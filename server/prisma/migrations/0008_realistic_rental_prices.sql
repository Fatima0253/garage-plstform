-- Adjust rental car daily rates to match actual Bahrain rental market.
-- Reference: Tooranco Rent a Car (Yaris 1.5L = 11, Corolla 2.0L = 14,
-- Elantra 2.0L = 22, Sunny 1.5L = 11) and SelfDrive Bahrain (Honda City,
-- Sunny ~9 BHD/day economy floor).

UPDATE "RentalCar" SET dailyRateBhd = 10  WHERE id = 'rent_zaimour_sunny';      -- economy
UPDATE "RentalCar" SET dailyRateBhd = 10  WHERE id = 'rent_zaimour_pegas';      -- economy
UPDATE "RentalCar" SET dailyRateBhd = 11  WHERE id = 'rent_karbabad_yaris';     -- compact (matches Tooranco)
UPDATE "RentalCar" SET dailyRateBhd = 12  WHERE id = 'rent_madoub_lancer';      -- older sedan
UPDATE "RentalCar" SET dailyRateBhd = 14  WHERE id = 'rent_madoub_corolla';     -- mid-size (matches Tooranco)
UPDATE "RentalCar" SET dailyRateBhd = 16  WHERE id = 'rent_karbabad_mgzs';      -- compact SUV
UPDATE "RentalCar" SET dailyRateBhd = 18  WHERE id = 'rent_madoub_elantra';     -- mid-size
UPDATE "RentalCar" SET dailyRateBhd = 18  WHERE id = 'rent_karbabad_civic';     -- mid-size

-- Luxury — published rates aren't online, but Bahrain luxury rental market
-- runs ~60–150 BHD/day for top-tier SUVs.
UPDATE "RentalCar" SET dailyRateBhd = 85  WHERE id = 'rent_madoub_lexuslx';     -- Lexus LX 600
UPDATE "RentalCar" SET dailyRateBhd = 90  WHERE id = 'rent_karbabad_cayenne';   -- Porsche Cayenne
UPDATE "RentalCar" SET dailyRateBhd = 110 WHERE id = 'rent_zaimour_rangerover'; -- Range Rover (top tier)
