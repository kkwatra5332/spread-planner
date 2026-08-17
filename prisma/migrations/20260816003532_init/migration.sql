-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "hostToken" TEXT NOT NULL,
    "guestToken" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'polling',
    "finalizedDateId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DateOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "time" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DateOption_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DateVote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "dateOptionId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "guestName" TEXT NOT NULL,
    "availability" TEXT NOT NULL,
    "votedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DateVote_dateOptionId_fkey" FOREIGN KEY ("dateOptionId") REFERENCES "DateOption" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Guest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rsvpStatus" TEXT NOT NULL DEFAULT 'invited',
    "headcount" INTEGER NOT NULL DEFAULT 1,
    "dietaryRestrictions" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Guest_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FoodItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantityNote" TEXT,
    "dietaryTags" TEXT,
    "claimedByGuestId" TEXT,
    "claimedByName" TEXT,
    "status" TEXT NOT NULL DEFAULT 'unclaimed',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FoodItem_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Event_hostToken_key" ON "Event"("hostToken");

-- CreateIndex
CREATE UNIQUE INDEX "Event_guestToken_key" ON "Event"("guestToken");

-- CreateIndex
CREATE UNIQUE INDEX "DateVote_dateOptionId_guestId_key" ON "DateVote"("dateOptionId", "guestId");

-- CreateIndex
CREATE UNIQUE INDEX "Guest_eventId_guestId_key" ON "Guest"("eventId", "guestId");
