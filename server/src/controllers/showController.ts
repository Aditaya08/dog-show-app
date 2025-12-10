import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const createShow = async (req: Request, res: Response) => {
  try {
    const showData = {
      ...req.body,
      createdById: req.user?.userId || req.body.createdById,
    };

    const show = await prisma.show.create({
      data: showData,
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
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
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
  try {
    const { id } = req.params;
    const show = await prisma.show.update({
      where: { id },
      data: req.body,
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
    console.error('Delete show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
