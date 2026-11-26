BEGIN;

CREATE SCHEMA IF NOT EXISTS "public";

CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'USER');

CREATE TYPE "ShowType" AS ENUM ('CHAMPIONSHIP', 'OPEN', 'SPECIALTY');

CREATE TYPE "ShowStatus" AS ENUM ('UPCOMING', 'OPEN_FOR_ENTRIES', 'ONGOING', 'COMPLETED');

CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE');

CREATE TYPE "AgeClass" AS ENUM ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H');

CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED');

CREATE TYPE "RegistrationStatus" AS ENUM ('REGISTERED', 'APPROVED', 'CHECKED_IN', 'JUDGED', 'WITHDRAWN');

CREATE TYPE "AwardType" AS ENUM ('BOB', 'RBOB', 'CC', 'RCC', 'BOS', 'GROUP_1', 'GROUP_2', 'GROUP_3', 'GROUP_4', 'BIS', 'RBIS');

CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "firstName" TEXT,
    "lastName" TEXT,
    "phone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLogin" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "shows" (
    "id" TEXT NOT NULL,
    "showName" TEXT NOT NULL,
    "showDate" TIMESTAMP(3) NOT NULL,
    "closingDate" TIMESTAMP(3) NOT NULL,
    "venue" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "showType" "ShowType" NOT NULL,
    "status" "ShowStatus" NOT NULL DEFAULT 'UPCOMING',
    "entryFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxEntries" INTEGER,
    "currentEntries" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shows_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "breeds" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "groupNumber" INTEGER NOT NULL,
    "groupName" TEXT NOT NULL,
    "origin" TEXT,

    CONSTRAINT "breeds_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "dogs" (
    "id" TEXT NOT NULL,
    "dogName" TEXT NOT NULL,
    "breedName" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "gender" "Gender" NOT NULL,
    "color" TEXT,
    "microchipNumber" TEXT,
    "kcRegistrationNumber" TEXT,
    "ownerName" TEXT NOT NULL,
    "ownerAddress" TEXT NOT NULL,
    "ownerPhone" TEXT NOT NULL,
    "ownerEmail" TEXT NOT NULL,
    "breederName" TEXT,
    "sireName" TEXT,
    "damName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dogs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "registrations" (
    "id" TEXT NOT NULL,
    "exhibitNumber" TEXT NOT NULL,
    "dogId" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "breedId" TEXT NOT NULL,
    "breedGroup" INTEGER NOT NULL,
    "ageInMonths" INTEGER NOT NULL,
    "ageClass" "AgeClass" NOT NULL,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "amount" DOUBLE PRECISION,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'REGISTERED',
    "notes" TEXT,
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "awards" (
    "id" TEXT NOT NULL,
    "registrationId" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "awardType" "AwardType" NOT NULL,
    "judgeName" TEXT,
    "ringNumber" INTEGER,
    "notes" TEXT,
    "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "awards_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE UNIQUE INDEX "breeds_name_key" ON "breeds"("name");

CREATE UNIQUE INDEX "dogs_microchipNumber_key" ON "dogs"("microchipNumber");

CREATE UNIQUE INDEX "registrations_showId_exhibitNumber_key" ON "registrations"("showId", "exhibitNumber");

ALTER TABLE "shows" ADD CONSTRAINT "shows_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "registrations" ADD CONSTRAINT "registrations_dogId_fkey" FOREIGN KEY ("dogId") REFERENCES "dogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "registrations" ADD CONSTRAINT "registrations_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "registrations" ADD CONSTRAINT "registrations_breedId_fkey" FOREIGN KEY ("breedId") REFERENCES "breeds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "awards" ADD CONSTRAINT "awards_registrationId_fkey" FOREIGN KEY ("registrationId") REFERENCES "registrations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "awards" ADD CONSTRAINT "awards_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
