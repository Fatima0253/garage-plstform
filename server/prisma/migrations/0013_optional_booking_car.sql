-- Make Booking.carId optional and switch the foreign-key delete behavior
-- from CASCADE to SET NULL. SQLite can't ALTER COLUMN in place, so we
-- recreate the table.

PRAGMA foreign_keys=OFF;

CREATE TABLE "Booking_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerId" TEXT NOT NULL,
    "garageId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "carId" TEXT,
    "scheduledAt" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "pickupRequested" BOOLEAN NOT NULL DEFAULT false,
    "pickupAddress" TEXT,
    "priceBhd" REAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Booking_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Booking_garageId_fkey"   FOREIGN KEY ("garageId")   REFERENCES "Garage" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Booking_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Booking_carId_fkey"     FOREIGN KEY ("carId")     REFERENCES "Car" ("id")     ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "Booking_new" (id, customerId, garageId, serviceId, carId, scheduledAt, status, pickupRequested, pickupAddress, priceBhd, notes, createdAt, updatedAt)
SELECT id, customerId, garageId, serviceId, carId, scheduledAt, status, pickupRequested, pickupAddress, priceBhd, notes, createdAt, updatedAt FROM "Booking";

DROP TABLE "Booking";
ALTER TABLE "Booking_new" RENAME TO "Booking";

PRAGMA foreign_keys=ON;
