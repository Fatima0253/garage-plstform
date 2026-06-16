-- Add 3 luxury rentals — one at each of the 3 garages that offer rentals.
-- Photos are sourced from Wikipedia leads of the respective models.

INSERT INTO "RentalCar" (id, garageId, make, model, year, dailyRateBhd, imageUrl, available) VALUES
  ('rent_madoub_lexuslx',     'seed_garage_madoub',   'Lexus',      'LX 600',   2023, 95,  '/cars/lexuslx.jpg',    1),
  ('rent_zaimour_rangerover', 'seed_garage_zaimour',  'Land Rover', 'Range Rover', 2022, 120, '/cars/rangerover.jpg', 1),
  ('rent_karbabad_cayenne',   'seed_garage_karbabad', 'Porsche',    'Cayenne',  2024, 110, '/cars/cayenne.jpg',    1);
