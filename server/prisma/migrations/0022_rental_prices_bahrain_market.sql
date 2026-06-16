-- Bring rental rates in line with the real Bahrain daily rental market.
-- Economy cars were priced below operating cost; luxury rates nudged up to
-- match published rates in the Kingdom.

UPDATE "RentalCar" SET dailyRateBhd = 10 WHERE id = 'rent_zaimour_pegas';        -- Kia Pegas
UPDATE "RentalCar" SET dailyRateBhd = 10 WHERE id = 'rent_zaimour_sunny';        -- Nissan Sunny
UPDATE "RentalCar" SET dailyRateBhd = 12 WHERE id = 'rent_karbabad_yaris';       -- Toyota Yaris
UPDATE "RentalCar" SET dailyRateBhd = 9  WHERE id = 'rent_madoub_lancer';        -- Mitsubishi Lancer (older model)
UPDATE "RentalCar" SET dailyRateBhd = 13 WHERE id = 'rent_madoub_corolla';       -- Toyota Corolla
UPDATE "RentalCar" SET dailyRateBhd = 9  WHERE id = 'rent_karbabad_mgzs';        -- MG ZS (compact crossover)
UPDATE "RentalCar" SET dailyRateBhd = 15 WHERE id = 'rent_karbabad_civic';       -- Honda Civic
UPDATE "RentalCar" SET dailyRateBhd = 15 WHERE id = 'rent_madoub_elantra';       -- Hyundai Elantra

UPDATE "RentalCar" SET dailyRateBhd = 55 WHERE id = 'rent_madoub_lexuslx';       -- Lexus LX 600
UPDATE "RentalCar" SET dailyRateBhd = 60 WHERE id = 'rent_karbabad_cayenne';     -- Porsche Cayenne
UPDATE "RentalCar" SET dailyRateBhd = 55 WHERE id = 'rent_zaimour_rangerover';   -- Range Rover
