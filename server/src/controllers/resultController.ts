import type { AwardType, Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import prisma from '../utils/prisma';

const categories = ['breed', 'group', 'show'] as const;
type Category = (typeof categories)[number];

const categoryByAwardType: Record<AwardType, Category> = {
  BOB: 'breed',
  RBOB: 'breed',
  CC: 'breed',
  RCC: 'breed',
  BOS: 'breed',
  GROUP_1: 'group',
  GROUP_2: 'group',
  GROUP_3: 'group',
  GROUP_4: 'group',
  BIS: 'show',
  RBIS: 'show',
};

const resultAwardSelect = {
  id: true,
  awardType: true,
  judgeName: true,
  ringNumber: true,
  registration: {
    select: {
      exhibitNumber: true,
      breedGroup: true,
      breed: { select: { name: true } },
      dog: { select: { dogName: true, gender: true } },
    },
  },
} satisfies Prisma.AwardSelect;

type ResultAward = Prisma.AwardGetPayload<{ select: typeof resultAwardSelect }>;

function toResult({ id, awardType, judgeName, ringNumber, registration }: ResultAward) {
  return {
    id,
    awardType,
    judgeName,
    ringNumber,
    exhibitNumber: registration.exhibitNumber,
    breedGroup: registration.breedGroup,
    breedName: registration.breed.name,
    dogName: registration.dog.dogName,
    gender: registration.dog.gender,
  };
}

export const getShowResults = async (req: Request<{ showId: string }>, res: Response) => {
  const { showId } = req.params;

  try {
    const show = await prisma.show.findUnique({
      where: { id: showId },
      select: {
        awards: {
          where: { registration: { showId } },
          select: resultAwardSelect,
          orderBy: [
            { awardType: 'asc' },
            { registration: { breedGroup: 'asc' } },
            { registration: { breed: { name: 'asc' } } },
            { registration: { exhibitNumber: 'asc' } },
            { id: 'asc' },
          ],
        },
      },
    });

    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }

    const resultsByCategory: Record<Category, ReturnType<typeof toResult>[]> = {
      breed: [],
      group: [],
      show: [],
    };
    for (const award of show.awards) {
      resultsByCategory[categoryByAwardType[award.awardType]].push(toResult(award));
    }

    return res.json({
      showId,
      provisional: true,
      categories: categories.map(category => ({ category, results: resultsByCategory[category] })),
    });
  } catch (error) {
    console.error('Get show results error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
