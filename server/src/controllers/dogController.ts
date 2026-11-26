import { Gender, Prisma } from '@prisma/client';
import type { Dog } from '@prisma/client';
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const requiredTextFields = {
  dog_name: 'dogName',
  breed: 'breedName',
  owner_name: 'ownerName',
} as const;

const contactFields = {
  owner_address: 'ownerAddress',
  owner_phone: 'ownerPhone',
  owner_email: 'ownerEmail',
} as const;

const nullableFields = {
  color: 'color',
  microchip_number: 'microchipNumber',
  registration_number: 'kcRegistrationNumber',
  breeder_name: 'breederName',
  sire_info: 'sireName',
  dam_info: 'damName',
} as const;

type DogData = Partial<Omit<Prisma.DogCreateInput, 'id' | 'registrations' | 'createdAt' | 'updatedAt' | 'dateOfBirth'>> & {
  dateOfBirth?: Date;
};

class DogRequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function readText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.includes('\0')) {
    throw new DogRequestError(400, field + ' must be a valid string');
  }
  return value.trim();
}

function parseBirthDate(value: unknown): Date {
  const input = readText(value, 'date_of_birth');
  const isoDate = /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/;
  const day = input.slice(0, 10);
  const midnight = new Date(day);
  const date = new Date(input);
  if (!isoDate.test(input) || !Number.isFinite(date.getTime()) ||
      !Number.isFinite(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) {
    throw new DogRequestError(400, 'date_of_birth must be a valid ISO date or date-time');
  }
  const today = new Date().toISOString().slice(0, 10);
  if (day > today || date.toISOString().slice(0, 10) > today) {
    throw new DogRequestError(400, 'date_of_birth cannot be after today');
  }
  return date;
}

function parseDogData(body: unknown): DogData {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new DogRequestError(400, 'Dog payload must be an object');
  }

  const input = body as Record<string, unknown>;
  const hasField = (field: string) => Object.prototype.hasOwnProperty.call(input, field);
  const data: DogData = {};
  for (const [field, key] of Object.entries(requiredTextFields)) {
    if (!hasField(field)) continue;
    const value = readText(input[field], field);
    if (!value) throw new DogRequestError(400, field + ' is required');
    data[key] = value;
  }
  if (hasField('date_of_birth')) {
    data.dateOfBirth = parseBirthDate(input.date_of_birth);
  }
  if (hasField('gender')) {
    const gender = readText(input.gender, 'gender').toUpperCase();
    if (gender !== Gender.MALE && gender !== Gender.FEMALE) {
      throw new DogRequestError(400, 'gender must be Male or Female');
    }
    data.gender = gender;
  }
  for (const [field, key] of Object.entries(contactFields)) {
    if (!hasField(field)) continue;
    const value = input[field] === null ? '' : readText(input[field], field);
    if (field === 'owner_email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new DogRequestError(400, 'owner_email must be a valid email address');
    }
    data[key] = value;
  }
  for (const [field, key] of Object.entries(nullableFields)) {
    if (!hasField(field)) continue;
    data[key] = input[field] === null ? null : readText(input[field], field) || null;
  }
  return data;
}

function toDogResponse(dog: Dog) {
  return {
    id: dog.id,
    dog_name: dog.dogName,
    breed: dog.breedName,
    date_of_birth: dog.dateOfBirth,
    gender: dog.gender === Gender.MALE ? 'Male' : 'Female',
    color: dog.color,
    microchip_number: dog.microchipNumber,
    registration_number: dog.kcRegistrationNumber,
    owner_name: dog.ownerName,
    owner_address: dog.ownerAddress || null,
    owner_phone: dog.ownerPhone || null,
    owner_email: dog.ownerEmail || null,
    breeder_name: dog.breederName,
    sire_info: dog.sireName,
    dam_info: dog.damName,
    created_at: dog.createdAt,
    updated_at: dog.updatedAt,
  };
}

function handleDogError(res: Response, error: unknown, operation: string) {
  if (error instanceof DogRequestError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2025':
        return res.status(404).json({ error: 'Dog not found' });
      case 'P2002':
        return res.status(409).json({ error: 'Microchip number already exists' });
      case 'P2003':
      case 'P2034':
        return res.status(409).json({ error: 'Dog record has a conflicting change or reference' });
    }
  }
  console.error(operation, error instanceof Prisma.PrismaClientKnownRequestError ? error.code : 'Unexpected error');
  return res.status(500).json({ error: 'Internal server error' });
}

async function requireBreed(db: Prisma.TransactionClient, name: string) {
  const breed = await db.breed.findUnique({ where: { name }, select: { id: true } });
  if (!breed) throw new DogRequestError(400, 'breed must match a known breed name');
}

async function lockDog(tx: Prisma.TransactionClient, id: string) {
  // Block foreign-key inserts until the registration check and write finish.
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "dogs" WHERE "id" = ${id} FOR UPDATE
  `;
  if (rows.length === 0) throw new DogRequestError(404, 'Dog not found');
}

async function hasEntries(tx: Prisma.TransactionClient, dogId: string) {
  const entry = await tx.registration.findFirst({ where: { dogId }, select: { id: true } });
  return entry !== null;
}

const identityFields = ['dogName', 'breedName', 'gender', 'microchipNumber', 'kcRegistrationNumber'] as const;

function changesIdentity(data: DogData, dog: Dog): boolean {
  return identityFields.some((field) => data[field] !== undefined && data[field] !== dog[field]) ||
    (data.dateOfBirth !== undefined && data.dateOfBirth.getTime() !== dog.dateOfBirth.getTime());
}

function readFilter(value: unknown, field: string): string {
  return value === undefined ? '' : readText(value, field);
}

function containsFilter(value: string): Prisma.StringFilter {
  return { contains: value.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' };
}

export const createDog = async (req: Request, res: Response) => {
  try {
    const data = parseDogData(req.body);
    const { dogName, breedName, dateOfBirth, gender, ownerName } = data;
    if (!dogName) throw new DogRequestError(400, 'dog_name is required');
    if (!breedName) throw new DogRequestError(400, 'breed is required');
    if (!dateOfBirth) throw new DogRequestError(400, 'date_of_birth is required');
    if (!gender) throw new DogRequestError(400, 'gender is required');
    if (!ownerName) throw new DogRequestError(400, 'owner_name is required');
    await requireBreed(prisma, breedName);
    const dog = await prisma.dog.create({
      data: {
        ...data,
        dogName,
        breedName,
        dateOfBirth,
        gender,
        ownerName,
        ownerAddress: data.ownerAddress ?? '',
        ownerPhone: data.ownerPhone ?? '',
        ownerEmail: data.ownerEmail ?? '',
      },
    });
    res.status(201).json(toDogResponse(dog));
  } catch (error) {
    return handleDogError(res, error, 'Create dog');
  }
};

export const getDogs = async (req: Request, res: Response) => {
  try {
    const search = readFilter(req.query.search, 'search');
    const breed = readFilter(req.query.breed, 'breed');
    const owner = readFilter(req.query.owner, 'owner');
    const where: Prisma.DogWhereInput = {};
    if (search) {
      const match = containsFilter(search);
      where.OR = [
        { dogName: match },
        { breedName: match },
        { ownerName: match },
        { microchipNumber: match },
        { kcRegistrationNumber: match },
      ];
    }
    if (breed) where.breedName = breed;
    if (owner) where.ownerName = containsFilter(owner);

    const dogs = await prisma.dog.findMany({ where, orderBy: [{ dogName: 'asc' }, { id: 'asc' }] });
    res.json(dogs.map(toDogResponse));
  } catch (error) {
    return handleDogError(res, error, 'List dogs');
  }
};

export const getDog = async (req: Request, res: Response) => {
  try {
    const id = readText(req.params.id, 'id');
    const dog = await prisma.dog.findUniqueOrThrow({ where: { id } });
    res.json(toDogResponse(dog));
  } catch (error) {
    return handleDogError(res, error, 'Get dog');
  }
};

export const updateDog = async (req: Request, res: Response) => {
  try {
    const id = readText(req.params.id, 'id');
    const data = parseDogData(req.body);
    if (Object.keys(data).length === 0) {
      throw new DogRequestError(400, 'Provide at least one editable dog field');
    }
    const dog = await prisma.$transaction(async (tx) => {
      await lockDog(tx, id);
      const current = await tx.dog.findUniqueOrThrow({ where: { id } });
      if (changesIdentity(data, current) && await hasEntries(tx, id)) {
        throw new DogRequestError(409, 'Dog name, breed, date of birth, gender, microchip and registration number cannot change while show entries exist');
      }
      if (data.breedName !== undefined && data.breedName !== current.breedName) {
        await requireBreed(tx, data.breedName);
      }
      return tx.dog.update({ where: { id }, data });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
    res.json(toDogResponse(dog));
  } catch (error) {
    return handleDogError(res, error, 'Update dog');
  }
};

export const deleteDog = async (req: Request, res: Response) => {
  try {
    const id = readText(req.params.id, 'id');
    await prisma.$transaction(async (tx) => {
      await lockDog(tx, id);
      if (await hasEntries(tx, id)) {
        throw new DogRequestError(409, 'Dog cannot be deleted while show entries exist');
      }
      await tx.dog.delete({ where: { id } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
    res.json({ message: 'Dog deleted successfully' });
  } catch (error) {
    return handleDogError(res, error, 'Delete dog');
  }
};

export const getBreeds = async (req: Request, res: Response) => {
  try {
    const groupInput = readFilter(req.query.group, 'group');
    if (groupInput && !/^(?:[1-9]|10)$/.test(groupInput)) {
      throw new DogRequestError(400, 'Invalid group number (1-10)');
    }
    const group = groupInput ? Number(groupInput) : undefined;
    const breeds = await prisma.breed.findMany({
      where: group === undefined ? undefined : { groupNumber: group },
      select: { name: true, groupName: true },
      orderBy: { name: 'asc' },
    });
    const names = breeds.map(({ name }) => name);
    if (group !== undefined) {
      return res.json({ group, groupName: breeds[0]?.groupName ?? 'Group ' + group, breeds: names });
    }
    res.json({ breeds: names });
  } catch (error) {
    return handleDogError(res, error, 'List breeds');
  }
};
