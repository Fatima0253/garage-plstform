-- Correct the Mitsubishi Lancer model year to match the available photo
-- (Lancer was discontinued in 2017; the listing previously said 2021
-- which doesn't exist as a factory model).
UPDATE "RentalCar" SET year = 2016 WHERE id = 'rent_madoub_lancer';
