-- Customer's payment-proof image (base64 data URL) — captured after they
-- submit their pickup fee transfer.
ALTER TABLE "Booking" ADD COLUMN "paymentProof" TEXT;
