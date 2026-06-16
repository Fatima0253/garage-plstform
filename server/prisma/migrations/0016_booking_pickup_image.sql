-- Pickup-spot photo (base64 data URL) so the driver can recognize the house.
ALTER TABLE "Booking" ADD COLUMN "pickupImage" TEXT;
