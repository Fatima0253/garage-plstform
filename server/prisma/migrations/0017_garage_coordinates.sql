-- Set approximate GPS coordinates for the 6 seed garages so the booking
-- page can calculate the pickup ETA (distance customer ↔ garage).

UPDATE "Garage" SET latitude = 26.2235, longitude = 50.5276 WHERE id = 'seed_garage_madoub';     -- Jidhafs
UPDATE "Garage" SET latitude = 26.2240, longitude = 50.5300 WHERE id = 'seed_garage_zaimour';    -- Jidhafs
UPDATE "Garage" SET latitude = 26.1850, longitude = 50.5420 WHERE id = 'seed_garage_karbabad';   -- Karawan in Salmabad
UPDATE "Garage" SET latitude = 26.1880, longitude = 50.5430 WHERE id = 'seed_garage_abuawn';     -- Abu Awn in Salmabad
UPDATE "Garage" SET latitude = 26.1870, longitude = 50.5440 WHERE id = 'seed_garage_mascot';     -- Mascot Gate in Salmabad
UPDATE "Garage" SET latitude = 26.2400, longitude = 50.5430 WHERE id = 'seed_garage_riffa';      -- Sun-Tech at Seef Mall
