import type { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getCertificateData = async (req: Request<{ showId: string }>, res: Response) => {
  const { showId } = req.params;
  const { exhibitNumber } = req.query;
  res.set('Cache-Control', 'private, no-store');

  if (exhibitNumber !== undefined && (typeof exhibitNumber !== 'string' || !exhibitNumber.trim())) {
    return res.status(400).json({ error: 'exhibitNumber must be a single non-empty string' });
  }

  try {
    const show = await prisma.show.findUnique({
      where: { id: showId },
      select: {
        showName: true,
        showDate: true,
        registrations: {
          where: exhibitNumber === undefined
            ? { awards: { some: { showId } } }
            : { exhibitNumber },
          orderBy: { exhibitNumber: 'asc' },
          select: {
            exhibitNumber: true,
            breed: { select: { name: true } },
            dog: { select: { dogName: true, ownerName: true } },
            awards: {
              where: { showId },
              orderBy: [{ awardType: 'asc' }, { id: 'asc' }],
              select: { awardType: true, judgeName: true, ringNumber: true },
            },
          },
        },
      },
    });

    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }
    if (exhibitNumber !== undefined && show.registrations.length === 0) {
      return res.status(404).json({ error: 'Exhibit not found for this show' });
    }

    return res.json({
      draft: true,
      showId,
      showName: show.showName,
      showDate: show.showDate.toISOString().slice(0, 10),
      entries: show.registrations.map(({ exhibitNumber, breed, dog, awards }) => ({
        exhibitNumber,
        dogName: dog.dogName,
        ownerName: dog.ownerName,
        breedName: breed.name,
        awards,
      })),
    });
  } catch (error) {
    console.error('Get certificate data error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
