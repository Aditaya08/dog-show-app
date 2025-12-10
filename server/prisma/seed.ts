import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const breeds = [
  // Group 1 - Sheepdogs & Cattledogs
  { name: "Border Collie", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "German Shepherd", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Australian Shepherd", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Belgian Malinois", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Shetland Sheepdog", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Collie", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Old English Sheepdog", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Pembroke Welsh Corgi", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  { name: "Cardigan Welsh Corgi", groupNumber: 1, groupName: "Sheepdogs & Cattledogs" },
  
  // Group 2 - Pinschers & Molossoids
  { name: "Rottweiler", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Dobermann", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Boxer", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Great Dane", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Mastiff", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Bullmastiff", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Saint Bernard", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Bernese Mountain Dog", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Newfoundland", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  { name: "Cane Corso", groupNumber: 2, groupName: "Pinschers & Molossoids" },
  
  // Group 3 - Terriers
  { name: "Airedale Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Bull Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Jack Russell Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Yorkshire Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Scottish Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "West Highland White Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Fox Terrier", groupNumber: 3, groupName: "Terriers" },
  { name: "Staffordshire Bull Terrier", groupNumber: 3, groupName: "Terriers" },
  
  // Group 4 - Dachshunds
  { name: "Dachshund Standard", groupNumber: 4, groupName: "Dachshunds" },
  { name: "Dachshund Miniature", groupNumber: 4, groupName: "Dachshunds" },
  
  // Group 5 - Spitz & Primitive Types
  { name: "Siberian Husky", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Alaskan Malamute", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Akita", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Shiba Inu", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Samoyed", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Chow Chow", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "Pomeranian", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  { name: "American Eskimo Dog", groupNumber: 5, groupName: "Spitz & Primitive Types" },
  
  // Group 6 - Scenthounds
  { name: "Beagle", groupNumber: 6, groupName: "Scenthounds" },
  { name: "Bloodhound", groupNumber: 6, groupName: "Scenthounds" },
  { name: "Basset Hound", groupNumber: 6, groupName: "Scenthounds" },
  { name: "Foxhound", groupNumber: 6, groupName: "Scenthounds" },
  
  // Group 7 - Pointing Dogs
  { name: "Pointer", groupNumber: 7, groupName: "Pointing Dogs" },
  { name: "German Shorthaired Pointer", groupNumber: 7, groupName: "Pointing Dogs" },
  { name: "Weimaraner", groupNumber: 7, groupName: "Pointing Dogs" },
  { name: "Vizsla", groupNumber: 7, groupName: "Pointing Dogs" },
  { name: "English Setter", groupNumber: 7, groupName: "Pointing Dogs" },
  { name: "Irish Setter", groupNumber: 7, groupName: "Pointing Dogs" },
  
  // Group 8 - Retrievers & Water Dogs
  { name: "Labrador Retriever", groupNumber: 8, groupName: "Retrievers & Water Dogs" },
  { name: "Golden Retriever", groupNumber: 8, groupName: "Retrievers & Water Dogs" },
  { name: "English Springer Spaniel", groupNumber: 8, groupName: "Retrievers & Water Dogs" },
  { name: "Cocker Spaniel", groupNumber: 8, groupName: "Retrievers & Water Dogs" },
  { name: "Flat-Coated Retriever", groupNumber: 8, groupName: "Retrievers & Water Dogs" },
  
  // Group 9 - Companion & Toy Dogs
  { name: "Poodle", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Bichon Frise", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Maltese", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Cavalier King Charles Spaniel", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Chihuahua", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Pug", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "French Bulldog", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Bulldog", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  { name: "Shih Tzu", groupNumber: 9, groupName: "Companion & Toy Dogs" },
  
  // Group 10 - Sighthounds
  { name: "Greyhound", groupNumber: 10, groupName: "Sighthounds" },
  { name: "Whippet", groupNumber: 10, groupName: "Sighthounds" },
  { name: "Afghan Hound", groupNumber: 10, groupName: "Sighthounds" },
  { name: "Saluki", groupNumber: 10, groupName: "Sighthounds" },
];

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dogshow.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@dogshow.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      firstName: 'Super',
      lastName: 'Admin',
    },
  });

  // Insert all breeds
  console.log('Creating breeds...');
  for (const breed of breeds) {
    await prisma.breed.upsert({
      where: { name: breed.name },
      update: {},
      create: breed,
    });
  }

  // Create sample show
  const show = await prisma.show.create({
    data: {
      showName: 'Spring Championship 2025',
      showDate: new Date('2025-05-15'),
      closingDate: new Date('2025-05-10'),
      venue: 'City Convention Center',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      showType: 'CHAMPIONSHIP',
      status: 'OPEN_FOR_ENTRIES',
      entryFee: 500,
      createdById: admin.id,
    },
  });

  console.log(`Created sample show: ${show.id}`);

  // Create sample dogs and registrations
  const goldenRetriever = await prisma.breed.findFirst({ where: { name: 'Golden Retriever' } });

  if (goldenRetriever) {
    const dog1 = await prisma.dog.create({
      data: {
        dogName: 'Max Royale',
        breedName: 'Golden Retriever',
        dateOfBirth: new Date('2024-01-15'),
        gender: 'MALE',
        color: 'Golden',
        ownerName: 'John Smith',
        ownerAddress: '123 Park Street, Mumbai',
        ownerPhone: '+91-9876543210',
        ownerEmail: 'john@example.com',
      },
    });

    await prisma.registration.create({
      data: {
        exhibitNumber: 'EXH-001',
        dogId: dog1.id,
        showId: show.id,
        breedId: goldenRetriever.id,
        breedGroup: 8,
        ageInMonths: 16,
        ageClass: 'C',
      },
    });
  }

  console.log('Seed completed!');
  console.log(`Created admin user: ${admin.email}`);
  console.log(`Created ${breeds.length} breeds`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

