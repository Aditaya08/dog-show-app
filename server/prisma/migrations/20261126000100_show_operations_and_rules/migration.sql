BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TABLE "show_rings" (
    "id" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "ringNumber" INTEGER NOT NULL,
    "label" TEXT,

    CONSTRAINT "show_rings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "judge_assignments" (
    "id" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "ringId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "judgeName" TEXT NOT NULL,

    CONSTRAINT "judge_assignments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rule_profiles" (
    "id" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "authority" TEXT NOT NULL DEFAULT 'KCI',
    "scheduleTitle" TEXT NOT NULL,
    "scheduleReference" TEXT NOT NULL,
    "definition" JSONB,
    "notes" TEXT,
    "showDateSnapshot" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rule_profiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "show_rings_showId_ringNumber_key" ON "show_rings"("showId", "ringNumber");

CREATE UNIQUE INDEX "show_rings_showId_id_key" ON "show_rings"("showId", "id");

CREATE UNIQUE INDEX "judge_assignments_showId_ringId_scope_key" ON "judge_assignments"("showId", "ringId", "scope");

CREATE INDEX "rule_profiles_createdById_idx" ON "rule_profiles"("createdById");

CREATE UNIQUE INDEX "rule_profiles_showId_version_key" ON "rule_profiles"("showId", "version");

ALTER TABLE "show_rings" ADD CONSTRAINT "show_rings_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "judge_assignments" ADD CONSTRAINT "judge_assignments_showId_ringId_fkey" FOREIGN KEY ("showId", "ringId") REFERENCES "show_rings"("showId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "rule_profiles" ADD CONSTRAINT "rule_profiles_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "rule_profiles" ADD CONSTRAINT "rule_profiles_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
