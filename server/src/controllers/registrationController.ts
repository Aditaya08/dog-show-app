import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// CRITICAL: Search endpoint for autocomplete
// This is used when typing in award cells
export const searchRegistrations = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;
    const { breed, query } = req.query;

    // Search for registrations where:
    // - showId matches
    // - breed matches
    // - exhibitNumber contains the query (not starts with, but CONTAINS)
    
    // Example: If query is "01", return EXH-001, EXH-010, EXH-101, etc.
    // If query is "15", return EXH-015, EXH-150, EXH-215, etc.

    const breedRecord = await prisma.breed.findFirst({
      where: { name: breed as string },
    });

    if (!breedRecord) {
      return res.json([]);
    }

    const registrations = await prisma.registration.findMany({
      where: {
        showId: showId,
        breedId: breedRecord.id,
        exhibitNumber: {
          contains: query as string,
          mode: 'insensitive',
        },
      },
      include: {
        dog: true,
        breed: true,
      },
      take: 10, // Limit suggestions
    });

    res.json(registrations.map(r => ({
      exhibitNumber: r.exhibitNumber,
      dogName: r.dog.dogName,
      ownerName: r.dog.ownerName,
      breedName: r.breed.name,
    })));
  } catch (error) {
    console.error('Search registrations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Validate exhibit number
export const validateExhibitNumber = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;
    const { breed, exhibitNo } = req.query;

    const breedRecord = await prisma.breed.findFirst({
      where: { name: breed as string },
    });

    if (!breedRecord) {
      return res.status(404).json({ message: 'Breed not found' });
    }

    const registration = await prisma.registration.findFirst({
      where: {
        showId: showId,
        exhibitNumber: exhibitNo as string,
        breedId: breedRecord.id,
      },
      include: {
        dog: true,
        breed: true,
      },
    });

    if (!registration) {
      return res.status(404).json({ message: 'Exhibit number not found for this breed' });
    }

    res.json({
      exhibitNumber: registration.exhibitNumber,
      dogName: registration.dog.dogName,
      ownerName: registration.dog.ownerName,
      breedName: registration.breed.name,
      ageClass: registration.ageClass,
      breedGroup: registration.breedGroup,
      registrationId: registration.id,
      id: registration.id,
    });
  } catch (error) {
    console.error('Validate exhibit number error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all registrations for dog list page
export const getRegistrationsByShow = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;
    const registrations = await prisma.registration.findMany({
      where: { showId },
      include: { 
        dog: true, 
        breed: true,
        awards: true,
      },
      orderBy: { exhibitNumber: 'asc' },
    });

    res.json(registrations);
  } catch (error) {
    console.error('Get registrations by show error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new registration
export const createRegistration = async (req: Request, res: Response) => {
  try {
    const { dogData, showDate } = req.body;
    const { showId } = req.params;

    // Get show to get showDate if not provided
    const show = await prisma.show.findUnique({ where: { id: showId } });
    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }

    const actualShowDate = showDate ? new Date(showDate) : show.showDate;

    // Calculate age and class
    const dateOfBirth = new Date(dogData.dateOfBirth);
    const years = actualShowDate.getFullYear() - dateOfBirth.getFullYear();
    const months = actualShowDate.getMonth() - dateOfBirth.getMonth();
    let totalMonths = years * 12 + months;
    if (actualShowDate.getDate() < dateOfBirth.getDate()) totalMonths--;

    let ageClass = 'F';
    if (totalMonths >= 3 && totalMonths < 6) ageClass = 'A';
    else if (totalMonths >= 6 && totalMonths < 9) ageClass = 'B';
    else if (totalMonths >= 9 && totalMonths < 18) ageClass = 'C';
    else if (totalMonths >= 12 && totalMonths < 24) ageClass = 'D';
    else if (totalMonths >= 18 && totalMonths < 84) ageClass = 'E';
    else if (totalMonths >= 84) ageClass = 'H';

    // Get breed group
    const breed = await prisma.breed.findFirst({ 
      where: { name: dogData.breed || dogData.breedName } 
    });

    if (!breed) {
      return res.status(404).json({ error: 'Breed not found' });
    }

    // Generate exhibit number
    const lastReg = await prisma.registration.findFirst({
      where: { showId },
      orderBy: { exhibitNumber: 'desc' },
    });
    
    const lastNum = lastReg 
      ? parseInt(lastReg.exhibitNumber.split('-')[1]) || 0
      : 0;
    const exhibitNumber = `EXH-${String(lastNum + 1).padStart(3, '0')}`;

    // Create dog
    const dog = await prisma.dog.create({
      data: {
        dogName: dogData.dogName,
        breedName: breed.name,
        dateOfBirth: dateOfBirth,
        gender: dogData.gender,
        color: dogData.color,
        ownerName: dogData.ownerName,
        ownerAddress: dogData.ownerAddress,
        ownerPhone: dogData.ownerPhone,
        ownerEmail: dogData.ownerEmail,
        breederName: dogData.breederName,
        sireName: dogData.sireName,
        damName: dogData.damName,
      },
    });

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        exhibitNumber,
        dogId: dog.id,
        showId,
        breedId: breed.id,
        breedGroup: breed.groupNumber,
        ageInMonths: totalMonths,
        ageClass: ageClass as any,
        paymentStatus: 'PENDING',
        status: 'REGISTERED',
      },
      include: {
        dog: true,
        breed: true,
      },
    });

    // Update show current entries
    await prisma.show.update({
      where: { id: showId },
      data: { currentEntries: { increment: 1 } },
    });

    res.status(201).json(registration);
  } catch (error: any) {
    console.error('Create registration error:', error);
    
    if (error.code === 'P2002') { // Unique violation
      return res.status(400).json({ error: 'Exhibit number already exists for this show' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update registration
export const updateRegistration = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // If dog data is provided, update dog first
    if (updateData.dogId || updateData.dog) {
      const registration = await prisma.registration.findUnique({
        where: { id },
        include: { dog: true },
      });

      if (!registration) {
        return res.status(404).json({ error: 'Registration not found' });
      }

      // Update dog if dog data provided
      if (updateData.dog) {
        await prisma.dog.update({
          where: { id: registration.dogId },
          data: updateData.dog,
        });
      }

      // Remove dog from updateData
      delete updateData.dog;
      delete updateData.dogId;
    }

    // Update registration
    const registration = await prisma.registration.update({
      where: { id },
      data: updateData,
      include: {
        dog: true,
        breed: true,
      },
    });

    res.json(registration);
  } catch (error: any) {
    console.error('Update registration error:', error);
    
    if (error.code === 'P2002') { // Unique violation
      return res.status(400).json({ error: 'Exhibit number already exists for this show' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Other existing endpoints
export const getRegistrations = async (req: Request, res: Response) => {
  try {
    const registrations = await prisma.registration.findMany({
      include: { dog: true, breed: true },
    });
    res.json(registrations);
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getRegistration = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { dog: true, breed: true, awards: true },
    });

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.json(registration);
  } catch (error) {
    console.error('Get registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteRegistration = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.registration.delete({ where: { id } });
    res.json({ message: 'Registration deleted successfully' });
  } catch (error) {
    console.error('Delete registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
