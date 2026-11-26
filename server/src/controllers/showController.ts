import { Request, Response } from 'express';
import { ShowStatus, ShowType } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import prisma from '../utils/prisma';

const locationFields = ['venue', 'city', 'state', 'country'] as const;
type EditableScalar =
  | typeof locationFields[number]
  | 'showName' | 'showType' | 'status' | 'entryFee' | 'maxEntries' | 'notes';
type ShowData = Partial<Pick<Prisma.ShowUncheckedCreateInput, EditableScalar>> & {
  showDate?: Date;
  closingDate?: Date;
};

const fieldAliases = new Map([
  ['show_name', 'showName'],
  ['show_date', 'showDate'],
  ['show_type', 'showType'],
]);

class InvalidShowInput extends Error {}

function parseShowDate(value: unknown, field: string): Date {
  const isoDateTime = /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?)?$/;
  const match = typeof value === 'string' ? isoDateTime.exec(value) : null;
  if (!match || match[0] !== value) {
    throw new InvalidShowInput(`${field} must be a valid ISO date or date-time`);
  }

  const [input, timezone] = match;
  const calendarDate = input.slice(0, 10);
  const midnight = new Date(calendarDate);
  const date = input.length === 10 || timezone ? new Date(input) : new Date(`${input}Z`);
  if (!Number.isFinite(date.getTime()) || !Number.isFinite(midnight.getTime())
      || midnight.toISOString().slice(0, 10) !== calendarDate) {
    throw new InvalidShowInput(`${field} must be a valid ISO date or date-time`);
  }
  return date;
}

function parseEnum<T extends string>(value: unknown, values: T[], field: string): T {
  const normalized = typeof value === 'string' ? value.toUpperCase() : value;
  const match = values.find((option) => option === normalized);
  if (!match) {
    throw new InvalidShowInput(`${field} must be one of ${values.join(', ')}`);
  }
  return match;
}

function parseShowData(body: unknown): ShowData {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new InvalidShowInput('Show payload must be an object');
  }

  const data: ShowData = {};
  const seen = new Set<string>();
  for (const [key, value] of Object.entries(body)) {
    const field = fieldAliases.get(key) ?? key;
    if (seen.has(field)) {
      throw new InvalidShowInput(`Provide ${field} only once`);
    }
    seen.add(field);

    switch (field) {
      case 'showName':
      case 'venue':
      case 'city':
      case 'state':
      case 'country':
        if (typeof value !== 'string' || (field === 'showName' && !value.trim())) {
          throw new InvalidShowInput(`${field} must be ${field === 'showName' ? 'a non-empty' : 'a'} string`);
        }
        data[field] = value;
        break;
      case 'showDate':
      case 'closingDate':
        data[field] = parseShowDate(value, field);
        break;
      case 'showType':
        data.showType = parseEnum(value, Object.values(ShowType), field);
        break;
      case 'status':
        data.status = parseEnum(value, Object.values(ShowStatus), field);
        break;
      case 'entryFee':
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
          throw new InvalidShowInput('entryFee must be a finite non-negative number');
        }
        data.entryFee = value;
        break;
      case 'maxEntries':
        if (value !== null && (typeof value !== 'number' || !Number.isInteger(value)
            || value < 0 || value > 2_147_483_647)) {
          throw new InvalidShowInput('maxEntries must be null or a non-negative 32-bit integer');
        }
        data.maxEntries = value;
        break;
      case 'notes':
        if (value !== null && typeof value !== 'string') {
          throw new InvalidShowInput('notes must be a string or null');
        }
        data.notes = value;
        break;
      default:
        throw new InvalidShowInput(`Field ${key} is not editable`);
    }
  }

  if (data.showDate && data.closingDate && data.closingDate > data.showDate) {
    throw new InvalidShowInput('closingDate must be on or before showDate');
  }
  return data;
}

function isShowNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025';
}

export const createShow = async (req: Request, res: Response) => {
  try {
    const createdById = req.user?.userId;
    if (typeof createdById !== 'string' || !createdById) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const data = parseShowData(req.body);
    const legacyForm = Object.prototype.hasOwnProperty.call(req.body, 'show_date');
    const { showName, showDate, showType } = data;
    const closingDate = data.closingDate ?? (legacyForm ? showDate : undefined);
    if (!showName || !showDate || !showType || !closingDate) {
      throw new InvalidShowInput('showName, showDate, closingDate and showType are required');
    }
    const { venue, city, state, country } = data;
    if (!legacyForm && locationFields.some((field) => data[field] === undefined)) {
      throw new InvalidShowInput('venue, city, state and country are required');
    }

    const show = await prisma.show.create({
      data: {
        ...data,
        showName,
        showDate,
        closingDate,
        showType,
        venue: venue ?? '',
        city: city ?? '',
        state: state ?? '',
        country: country ?? '',
        createdById,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
    res.status(201).json(show);
  } catch (error) {
    if (error instanceof InvalidShowInput) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Create show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getShows = async (req: Request, res: Response) => {
  try {
    const { status, search, startDate, endDate } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { showName: { contains: search as string, mode: 'insensitive' } },
        { venue: { contains: search as string, mode: 'insensitive' } },
        { city: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (startDate || endDate) {
      where.showDate = {};
      if (startDate) where.showDate.gte = new Date(startDate as string);
      if (endDate) where.showDate.lte = new Date(endDate as string);
    }

    const shows = await prisma.show.findMany({
      where,
      select: {
        id: true,
        showName: true,
        showDate: true,
        closingDate: true,
        venue: true,
        city: true,
        state: true,
        country: true,
        showType: true,
        status: true,
        entryFee: true,
        maxEntries: true,
        currentEntries: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { showDate: 'desc' },
    });
    res.json(shows);
  } catch (error) {
    console.error('Get shows error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getShow = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const show = await prisma.show.findUnique({
      where: { id },
      select: {
        id: true,
        showName: true,
        showDate: true,
        closingDate: true,
        venue: true,
        city: true,
        state: true,
        country: true,
        showType: true,
        status: true,
        entryFee: true,
        maxEntries: true,
        currentEntries: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }

    res.json(show);
  } catch (error) {
    console.error('Get show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateShow = async (req: Request, res: Response) => {
  const { id } = req.params;
  let dateConstraint: Pick<Prisma.ShowWhereInput, 'showDate' | 'closingDate'> = {};
  try {
    const data = parseShowData(req.body);
    if (Object.keys(data).length === 0) {
      throw new InvalidShowInput('Provide at least one editable show field');
    }

    const { showDate, closingDate } = data;
    // Compare a single supplied date with the stored date as part of the update.
    if (showDate && !closingDate) {
      dateConstraint = { closingDate: { lte: showDate } };
    } else if (closingDate && !showDate) {
      dateConstraint = { showDate: { gte: closingDate } };
    }
    const show = await prisma.show.update({
      where: { id, ...dateConstraint },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
    res.json(show);
  } catch (error) {
    if (error instanceof InvalidShowInput) {
      return res.status(400).json({ error: error.message });
    }
    if (isShowNotFound(error)) {
      try {
        if (Object.keys(dateConstraint).length > 0
            && await prisma.show.findUnique({ where: { id }, select: { id: true } })) {
          return res.status(400).json({ error: 'closingDate must be on or before showDate' });
        }
        return res.status(404).json({ error: 'Show not found' });
      } catch (lookupError) {
        console.error('Update show lookup error:', lookupError);
        return res.status(500).json({ error: 'Internal server error' });
      }
    }
    console.error('Update show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteShow = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.show.delete({ where: { id } });
    res.json({ message: 'Show deleted successfully' });
  } catch (error) {
    if (isShowNotFound(error)) {
      return res.status(404).json({ error: 'Show not found' });
    }
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2003') {
      return res.status(409).json({ error: 'Cannot delete a show with rule-profile history' });
    }
    console.error('Delete show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
