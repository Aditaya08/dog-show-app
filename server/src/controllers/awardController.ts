import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Get grid data for award page
export const getAwardGridData = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;

    const breeds = await prisma.breed.findMany({
      include: {
        registrations: {
          where: { showId },
          include: {
            awards: true,
            dog: true,
          },
        },
      },
      orderBy: [{ groupNumber: 'asc' }, { name: 'asc' }],
    });

    // Group breeds by groupNumber
    const grouped: any[] = [];
    let currentGroup = null;

    breeds.forEach(breed => {
      if (currentGroup !== breed.groupNumber) {
        if (currentGroup !== null) {
          grouped.push({ type: 'separator' });
        }
        grouped.push({
          type: 'group',
          groupNumber: breed.groupNumber,
          groupName: breed.groupName,
        });
        currentGroup = breed.groupNumber;
      }

      // Find awards for this breed
      const bobAward = breed.registrations
        .flatMap(r => r.awards)
        .find(a => a.awardType === 'BOB');
      const rbobAward = breed.registrations
        .flatMap(r => r.awards)
        .find(a => a.awardType === 'RBOB');
      const ccAward = breed.registrations
        .flatMap(r => r.awards)
        .find(a => a.awardType === 'CC');
      const rccAward = breed.registrations
        .flatMap(r => r.awards)
        .find(a => a.awardType === 'RCC');

      // Get registration data for awards
      const bobReg = bobAward
        ? breed.registrations.find(r => r.id === bobAward.registrationId)
        : null;
      const rbobReg = rbobAward
        ? breed.registrations.find(r => r.id === rbobAward.registrationId)
        : null;
      const ccReg = ccAward
        ? breed.registrations.find(r => r.id === ccAward.registrationId)
        : null;
      const rccReg = rccAward
        ? breed.registrations.find(r => r.id === rccAward.registrationId)
        : null;

      grouped.push({
        type: 'breed',
        breedName: breed.name,
        groupNumber: breed.groupNumber,
        entryCount: breed.registrations.length,
        showId,
        awards: {
          BOB: bobReg ? {
            exhibitNumber: bobReg.exhibitNumber,
            dogName: bobReg.dog.dogName,
            ownerName: bobReg.dog.ownerName,
            breedName: breed.name,
            ageClass: bobReg.ageClass,
            breedGroup: bobReg.breedGroup,
            registrationId: bobReg.id,
            id: bobReg.id,
            awardId: bobAward.id,
          } : null,
          RBOB: rbobReg ? {
            exhibitNumber: rbobReg.exhibitNumber,
            dogName: rbobReg.dog.dogName,
            ownerName: rbobReg.dog.ownerName,
            breedName: breed.name,
            ageClass: rbobReg.ageClass,
            breedGroup: rbobReg.breedGroup,
            registrationId: rbobReg.id,
            id: rbobReg.id,
            awardId: rbobAward.id,
          } : null,
          CC: ccReg ? {
            exhibitNumber: ccReg.exhibitNumber,
            dogName: ccReg.dog.dogName,
            ownerName: ccReg.dog.ownerName,
            breedName: breed.name,
            ageClass: ccReg.ageClass,
            breedGroup: ccReg.breedGroup,
            registrationId: ccReg.id,
            id: ccReg.id,
            awardId: ccAward.id,
          } : null,
          RCC: rccReg ? {
            exhibitNumber: rccReg.exhibitNumber,
            dogName: rccReg.dog.dogName,
            ownerName: rccReg.dog.ownerName,
            breedName: breed.name,
            ageClass: rccReg.ageClass,
            breedGroup: rccReg.breedGroup,
            registrationId: rccReg.id,
            id: rccReg.id,
            awardId: rccAward.id,
          } : null,
        },
      });
    });

    res.json(grouped);
  } catch (error) {
    console.error('Get award grid data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createAward = async (req: Request, res: Response) => {
  try {
    const { registrationId, showId, awardType, judgeName, ringNumber, notes } = req.body;

    // Check if award already exists for this registration and type
    const existing = await prisma.award.findFirst({
      where: {
        registrationId,
        awardType: awardType as any,
        showId,
      },
    });

    // If exists, delete old one first
    if (existing) {
      await prisma.award.delete({ where: { id: existing.id } });
    }

    const award = await prisma.award.create({
      data: {
        registrationId,
        showId,
        awardType: awardType as any,
        judgeName: judgeName || null,
        ringNumber: ringNumber || null,
        notes: notes || null,
      },
      include: {
        registration: {
          include: {
            dog: true,
          },
        },
      },
    });

    res.status(201).json(award);
  } catch (error) {
    console.error('Create award error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteAward = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.award.delete({ where: { id } });
    res.json({ message: 'Award deleted successfully' });
  } catch (error) {
    console.error('Delete award error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAwards = async (req: Request, res: Response) => {
  try {
    const awards = await prisma.award.findMany({
      include: {
        registration: {
          include: {
            dog: true,
            breed: true,
          },
        },
      },
    });
    res.json(awards);
  } catch (error) {
    console.error('Get awards error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAward = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const award = await prisma.award.findUnique({
      where: { id },
      include: {
        registration: {
          include: {
            dog: true,
            breed: true,
          },
        },
      },
    });

    if (!award) {
      return res.status(404).json({ error: 'Award not found' });
    }

    res.json(award);
  } catch (error) {
    console.error('Get award error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAwardsByShow = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;
    const awards = await prisma.award.findMany({
      where: { showId },
      include: {
        registration: {
          include: {
            dog: true,
            breed: true,
          },
        },
      },
    });
    res.json(awards);
  } catch (error) {
    console.error('Get awards by show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateAward = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const award = await prisma.award.update({
      where: { id },
      data: req.body,
      include: {
        registration: {
          include: {
            dog: true,
            breed: true,
          },
        },
      },
    });
    res.json(award);
  } catch (error) {
    console.error('Update award error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
