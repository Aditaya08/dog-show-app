// Note: This file needs to be run from the compiled dist folder
// Use: cd server && npm run build && node dist/../database/seed.js
// Or better: Use ts-node to run directly

import pool from '../server/src/config/database';
import { UserModel } from '../server/src/models/User';
import { ShowModel } from '../server/src/models/Show';
import { DogModel } from '../server/src/models/Dog';
import { RegistrationModel } from '../server/src/models/Registration';
import { AwardModel } from '../server/src/models/Award';
import { getAllBreeds } from '../server/src/config/breeds';

async function seed() {
  try {
    console.log('Starting database seed...');

    // Clear existing data (in reverse order due to foreign keys)
    await pool.query('DELETE FROM awards');
    await pool.query('DELETE FROM registrations');
    await pool.query('DELETE FROM dogs');
    await pool.query('DELETE FROM shows');
    await pool.query('DELETE FROM users');

    console.log('Cleared existing data');

    // Seed Users
    console.log('Seeding users...');
    const superAdmin = await UserModel.create({
      username: 'superadmin',
      email: 'admin@dogshow.com',
      password: 'Admin@123',
      role: 'SUPER_ADMIN',
    });

    const admin1 = await UserModel.create({
      username: 'admin1',
      email: 'admin1@dogshow.com',
      password: 'Admin@123',
      role: 'ADMIN',
    });

    const admin2 = await UserModel.create({
      username: 'admin2',
      email: 'admin2@dogshow.com',
      password: 'Admin@123',
      role: 'ADMIN',
    });

    const user1 = await UserModel.create({
      username: 'user1',
      email: 'user1@dogshow.com',
      password: 'User@123',
      role: 'USER',
    });

    const user2 = await UserModel.create({
      username: 'user2',
      email: 'user2@dogshow.com',
      password: 'User@123',
      role: 'USER',
    });

    const user3 = await UserModel.create({
      username: 'user3',
      email: 'user3@dogshow.com',
      password: 'User@123',
      role: 'USER',
    });

    console.log('Users seeded');

    // Seed Shows
    console.log('Seeding shows...');
    const today = new Date();
    const pastDate = new Date(today);
    pastDate.setDate(pastDate.getDate() - 30);
    
    const upcomingDate = new Date(today);
    upcomingDate.setDate(upcomingDate.getDate() + 30);

    const show1 = await ShowModel.create({
      show_name: 'Championship Dog Show 2024',
      show_date: pastDate,
      venue: 'Exhibition Center',
      city: 'New York',
      state: 'NY',
      country: 'USA',
      show_type: 'Championship',
      status: 'Completed',
      created_by: admin1.id,
    });

    const show2 = await ShowModel.create({
      show_name: 'Summer Open Show 2024',
      show_date: today,
      venue: 'Fairgrounds',
      city: 'Los Angeles',
      state: 'CA',
      country: 'USA',
      show_type: 'Open',
      status: 'Ongoing',
      created_by: admin1.id,
    });

    const show3 = await ShowModel.create({
      show_name: 'Fall Championship Show 2024',
      show_date: upcomingDate,
      venue: 'Convention Center',
      city: 'Chicago',
      state: 'IL',
      country: 'USA',
      show_type: 'Championship',
      status: 'Upcoming',
      created_by: admin2.id,
    });

    console.log('Shows seeded');

    // Seed Dogs
    console.log('Seeding dogs...');
    const breeds = getAllBreeds();
    const dogNames = [
      'Max', 'Bella', 'Charlie', 'Luna', 'Cooper', 'Daisy', 'Rocky', 'Molly',
      'Buddy', 'Sadie', 'Bear', 'Lucy', 'Duke', 'Zoe', 'Jack', 'Lola',
      'Toby', 'Mia', 'Oliver', 'Chloe', 'Bentley', 'Sophie', 'Zeus', 'Lily',
      'Milo', 'Nala', 'Rex', 'Ruby', 'Oscar', 'Penny', 'Tucker', 'Rosie',
      'Jake', 'Gracie', 'Leo', 'Maggie', 'Finn', 'Emma', 'Gus', 'Willow',
    ];

    const ownerNames = [
      'John Smith', 'Emily Johnson', 'Michael Brown', 'Sarah Davis',
      'David Wilson', 'Jennifer Martinez', 'Robert Taylor', 'Lisa Anderson',
      'William Thomas', 'Amanda Jackson', 'James White', 'Michelle Harris',
      'Christopher Martin', 'Stephanie Thompson', 'Daniel Garcia', 'Nicole Martinez',
    ];

    const dogs = [];
    for (let i = 0; i < 30; i++) {
      const birthDate = new Date();
      birthDate.setFullYear(birthDate.getFullYear() - Math.floor(Math.random() * 10) - 1);
      birthDate.setMonth(Math.floor(Math.random() * 12));

      const dog = await DogModel.create({
        dog_name: dogNames[i % dogNames.length] + ` ${i + 1}`,
        breed: breeds[Math.floor(Math.random() * breeds.length)],
        date_of_birth: birthDate,
        gender: Math.random() > 0.5 ? 'Male' : 'Female',
        color: ['Black', 'Brown', 'White', 'Golden', 'Brindle', 'Merle'][Math.floor(Math.random() * 6)],
        microchip_number: `CHIP${String(i + 1).padStart(6, '0')}`,
        registration_number: `REG${String(i + 1).padStart(6, '0')}`,
        owner_name: ownerNames[i % ownerNames.length],
        owner_address: `${Math.floor(Math.random() * 9999) + 1} Main St, City, State ${Math.floor(Math.random() * 99999).toString().padStart(5, '0')}`,
        owner_phone: `555-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`,
        owner_email: `owner${i + 1}@example.com`,
        breeder_name: `Breeder ${i + 1}`,
        sire_info: `Sire ${i + 1}`,
        dam_info: `Dam ${i + 1}`,
      });
      dogs.push(dog);
    }

    console.log('Dogs seeded');

    // Seed Registrations
    console.log('Seeding registrations...');
    const registrations = [];
    for (let i = 0; i < 30; i++) {
      const show = [show1, show2, show3][i % 3];
      const dog = dogs[i];

      const registration = await RegistrationModel.create({
        dog_id: dog.id,
        show_id: show.id,
        payment_status: i % 3 === 0 ? 'Paid' : 'Pending',
        status: i % 4 === 0 ? 'Draft' : 'Registered',
        autoAssignGroup: true,
        autoAssignClass: true,
        autoGenerateExhibitNumber: true,
      });
      registrations.push(registration);
    }

    console.log('Registrations seeded');

    // Seed Awards
    console.log('Seeding awards...');
    const awardTypes = ['BOB', 'RBOB', 'CC', 'RCC', 'BOS', 'GROUP_1', 'GROUP_2', 'GROUP_3'];
    const judges = ['Judge Smith', 'Judge Johnson', 'Judge Brown', 'Judge Davis'];

    for (let i = 0; i < 15; i++) {
      const registration = registrations[Math.floor(Math.random() * registrations.length)];
      
      await AwardModel.create({
        registration_id: registration.id,
        show_id: registration.show_id,
        award_type: awardTypes[Math.floor(Math.random() * awardTypes.length)] as any,
        judged_by: judges[Math.floor(Math.random() * judges.length)],
        ring_number: `Ring ${Math.floor(Math.random() * 5) + 1}`,
        notes: `Excellent conformation and movement`,
      });
    }

    console.log('Awards seeded');
    console.log('Database seed completed successfully!');
    
    console.log('\n=== Seeded Data Summary ===');
    console.log('Users: 6 (1 Super Admin, 2 Admins, 3 Users)');
    console.log('Shows: 3');
    console.log('Dogs: 30');
    console.log('Registrations: 30');
    console.log('Awards: 15');
    console.log('\n=== Login Credentials ===');
    console.log('Super Admin: admin@dogshow.com / Admin@123');
    console.log('Admin 1: admin1@dogshow.com / Admin@123');
    console.log('User 1: user1@dogshow.com / User@123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
