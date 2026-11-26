import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const dogDetails = {
  id: true,
  dogName: true,
  breedName: true,
  gender: true,
  ownerName: true,
} as const;

const showDetails = {
  id: true,
  showName: true,
  showDate: true,
} as const;

function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

function legacyLabel(value: string) {
  return value.toLowerCase().replace(/(^|_)([a-z])/g, (_, separator, letter) =>
    (separator ? ' ' : '') + letter.toUpperCase()
  );
}

export const getShowEntryReport = async (req: Request<{ showId: string }>, res: Response) => {
  try {
    const { showId } = req.params;

    const rows = await prisma.registration.findMany({
      where: { showId },
      include: {
        dog: { select: { ...dogDetails, dateOfBirth: true } },
        show: { select: showDetails },
      },
      orderBy: { exhibitNumber: 'asc' },
    });
    const registrations = rows.map(row => ({
      id: row.id,
      dog_id: row.dogId,
      show_id: row.showId,
      exhibit_number: row.exhibitNumber,
      breed_group: row.breedGroup,
      age_class: row.ageClass,
      registration_date: dateOnly(row.registeredAt),
      payment_status: legacyLabel(row.paymentStatus),
      status: legacyLabel(row.status),
      created_at: row.registeredAt,
      updated_at: row.updatedAt,
      dog: {
        id: row.dog.id,
        dog_name: row.dog.dogName,
        breed: row.dog.breedName,
        date_of_birth: dateOnly(row.dog.dateOfBirth),
        gender: legacyLabel(row.dog.gender),
        owner_name: row.dog.ownerName,
      },
      show: {
        id: row.show.id,
        show_name: row.show.showName,
        show_date: dateOnly(row.show.showDate),
      },
    }));

    res.json({
      showId,
      totalEntries: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error('Get show entry report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getBreedDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;
    if (showId !== undefined && typeof showId !== 'string') {
      return res.status(400).json({ error: 'showId must be a string' });
    }

    const registrations = await prisma.registration.findMany({
      where: { showId: showId || undefined },
      select: { dog: { select: { breedName: true } } },
    });
    const counts = new Map<string, number>();
    for (const { dog: { breedName } } of registrations) {
      counts.set(breedName, (counts.get(breedName) ?? 0) + 1);
    }

    // The previous PostgreSQL COUNT(*) results were serialized as strings.
    res.json([...counts]
      .sort((a, b) => b[1] - a[1])
      .map(([breed, count]) => ({ breed, count: String(count) })));
  } catch (error) {
    console.error('Get breed distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getClassDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;
    if (showId !== undefined && typeof showId !== 'string') {
      return res.status(400).json({ error: 'showId must be a string' });
    }

    const rows = await prisma.registration.groupBy({
      by: ['ageClass'],
      where: { showId: showId || undefined },
      _count: { _all: true },
      orderBy: { ageClass: 'asc' },
    });
    res.json(rows.map(row => ({ age_class: row.ageClass, count: String(row._count._all) })));
  } catch (error) {
    console.error('Get class distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getGroupDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;
    if (showId !== undefined && typeof showId !== 'string') {
      return res.status(400).json({ error: 'showId must be a string' });
    }

    const rows = await prisma.registration.groupBy({
      by: ['breedGroup'],
      where: { showId: showId || undefined },
      _count: { _all: true },
      orderBy: { breedGroup: 'asc' },
    });
    res.json(rows.map(row => ({ breed_group: row.breedGroup, count: String(row._count._all) })));
  } catch (error) {
    console.error('Get group distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAwardsSummary = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;
    if (showId !== undefined && typeof showId !== 'string') {
      return res.status(400).json({ error: 'showId must be a string' });
    }

    const rows = await prisma.award.groupBy({
      by: ['awardType'],
      where: { showId: showId || undefined },
      _count: { _all: true },
    });
    // The legacy report sorted award types as text. PostgreSQL sorts enums by declaration order.
    rows.sort((a, b) => a.awardType.localeCompare(b.awardType));

    res.json({
      totalAwards: rows.reduce((sum, row) => sum + row._count._all, 0),
      byType: rows.map(row => ({ award_type: row.awardType, count: String(row._count._all) })),
    });
  } catch (error) {
    console.error('Get awards summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getJudgesBook = async (req: Request<{ showId: string }>, res: Response) => {
  try {
    const { showId } = req.params;

    const rows = await prisma.award.findMany({
      where: { showId },
      include: {
        registration: {
          select: {
            id: true,
            exhibitNumber: true,
            breedGroup: true,
            ageClass: true,
            dog: { select: dogDetails },
          },
        },
        show: { select: showDetails },
      },
      orderBy: { awardedAt: 'desc' },
    });
    const awards = rows.map(row => ({
      id: row.id,
      registration_id: row.registrationId,
      show_id: row.showId,
      award_type: row.awardType,
      awarded_at: row.awardedAt,
      judged_by: row.judgeName,
      ring_number: row.ringNumber === null ? null : String(row.ringNumber),
      notes: row.notes,
      // Award only stores awardedAt in the Prisma schema.
      created_at: row.awardedAt,
      updated_at: row.awardedAt,
      registration: {
        id: row.registration.id,
        exhibit_number: row.registration.exhibitNumber,
        breed_group: row.registration.breedGroup,
        age_class: row.registration.ageClass,
      },
      dog: {
        id: row.registration.dog.id,
        dog_name: row.registration.dog.dogName,
        breed: row.registration.dog.breedName,
        gender: legacyLabel(row.registration.dog.gender),
        owner_name: row.registration.dog.ownerName,
      },
      show: {
        id: row.show.id,
        show_name: row.show.showName,
        show_date: dateOnly(row.show.showDate),
      },
    }));

    const entries: Record<string, typeof awards> = Object.create(null);
    for (const award of awards) {
      const judge = award.judged_by || 'Unknown';
      (entries[judge] ??= []).push(award);
    }

    res.json({
      showId,
      judges: Object.keys(entries),
      entries,
    });
  } catch (error) {
    console.error('Get judges book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
