-- Add pickup details to bookings: type (driver vs flatbed), GPS location,
-- and a contact phone number that the driver can reach the customer on.

ALTER TABLE "Booking" ADD COLUMN "pickupType"  TEXT;
ALTER TABLE "Booking" ADD COLUMN "pickupLat"   REAL;
ALTER TABLE "Booking" ADD COLUMN "pickupLng"   REAL;
ALTER TABLE "Booking" ADD COLUMN "pickupPhone" TEXT;
