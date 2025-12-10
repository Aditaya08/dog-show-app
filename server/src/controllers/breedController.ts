import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getAllBreeds = async (req: Request, res: Response) => {
  try {
    const breeds = await prisma.breed.findMany({
      orderBy: [{ groupNumber: 'asc' }, { name: 'asc' }],
    });
    res.json(breeds);
  } catch (error) {
    console.error('Get breeds error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

