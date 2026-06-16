-- Add 2 more real Salmabad garages, and swap rental car images from random
-- Loremflickr keywords to actual Wikipedia photos of the correct model
-- (downloaded into client/public/cars/ so they're served by the web app).

-- ───── 1. New owner users ─────
INSERT INTO "User" (id, name, email, emailVerified, role, createdAt, updatedAt) VALUES
  ('seed_owner_mascot', 'Mascot Gate Owner', 'owner.mascot@example.bh', 1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_abuawn', 'Abu Awn Owner',     'owner.abuawn@example.bh', 1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ───── 2. Mascot Gate Garage — Salmabad, Road 421 ─────
INSERT INTO "Garage" (id, ownerId, name, description, address, area, phone, imageUrl, rating, reviewCount, pickupRadiusKm, offersPickup, offersRentals, verified, createdAt, updatedAt)
VALUES (
  'seed_garage_mascot',
  'seed_owner_mascot',
  'كراج بوابة مسقط (Mascot Gate Garage)',
  'Auto repair and maintenance workshop in Salmabad''s industrial area. A sister workshop, Muscat Auto Services (مسقط لخدمات السيارات), operates nearby at Road 417 — +973 3334 7698.',
  'Road 421, Salmabad',
  'Salmabad',
  '+973 3718 1424',
  'https://loremflickr.com/800/450/garage,auto,repair,workshop?lock=18',
  4.3, 0, 15, 1, 0, 1,
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_mascot_sat','seed_garage_mascot',6,450,1110),
  ('wh_mascot_sun','seed_garage_mascot',0,450,1110),
  ('wh_mascot_mon','seed_garage_mascot',1,450,1110),
  ('wh_mascot_tue','seed_garage_mascot',2,450,1110),
  ('wh_mascot_wed','seed_garage_mascot',3,450,1110),
  ('wh_mascot_thu','seed_garage_mascot',4,450,1110);

INSERT INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_mascot_oil',   'seed_garage_mascot', 'svc_oil_change',    14, 45, 1),
  ('gs_mascot_brake', 'seed_garage_mascot', 'svc_brake_service', 34, 90, 1),
  ('gs_mascot_diag',  'seed_garage_mascot', 'svc_diagnostics',   20, 45, 1),
  ('gs_mascot_tune',  'seed_garage_mascot', 'svc_tune_up',       52, 120,1),
  ('gs_mascot_ac',    'seed_garage_mascot', 'svc_ac_service',    26, 60, 1);

-- ───── 3. Abu Awn Garage — Salmabad, Block 704, Road 411 ─────
INSERT INTO "Garage" (id, ownerId, name, description, address, area, phone, imageUrl, rating, reviewCount, pickupRadiusKm, offersPickup, offersRentals, verified, createdAt, updatedAt)
VALUES (
  'seed_garage_abuawn',
  'seed_owner_abuawn',
  'كراج أبو عون (Abu Awn Garage)',
  'Trusted Salmabad workshop for maintenance, brakes and electrical work. Open Saturday–Thursday in two shifts: 7:30 AM – 12:30 PM and 2:30 PM – 6:30 PM. Closed Fridays. Second line: +973 1778 6438.',
  'Road 411, Block 704, Salmabad',
  'Salmabad',
  '+973 3986 6760',
  'https://loremflickr.com/800/450/garage,mechanic,car,workshop?lock=19',
  4.4, 0, 12, 1, 0, 1,
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_abuawn_sat','seed_garage_abuawn',6,450,1110),
  ('wh_abuawn_sun','seed_garage_abuawn',0,450,1110),
  ('wh_abuawn_mon','seed_garage_abuawn',1,450,1110),
  ('wh_abuawn_tue','seed_garage_abuawn',2,450,1110),
  ('wh_abuawn_wed','seed_garage_abuawn',3,450,1110),
  ('wh_abuawn_thu','seed_garage_abuawn',4,450,1110);

INSERT INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_abuawn_oil',   'seed_garage_abuawn', 'svc_oil_change',    14, 45, 1),
  ('gs_abuawn_brake', 'seed_garage_abuawn', 'svc_brake_service', 34, 90, 1),
  ('gs_abuawn_elec',  'seed_garage_abuawn', 'svc_electrical',    30, 90, 1),
  ('gs_abuawn_batt',  'seed_garage_abuawn', 'svc_battery',       26, 30, 1),
  ('gs_abuawn_diag',  'seed_garage_abuawn', 'svc_diagnostics',   20, 45, 1);

-- ───── 4. Real model-matching photos for rental cars ─────
-- (Wikipedia thumbs downloaded into client/public/cars/ so each photo matches
--  the actual car make + model, not a random Flickr keyword search.)
UPDATE "RentalCar" SET imageUrl = '/cars/corolla.jpg' WHERE id = 'rent_madoub_corolla';
UPDATE "RentalCar" SET imageUrl = '/cars/elantra.jpg' WHERE id = 'rent_madoub_elantra';
UPDATE "RentalCar" SET imageUrl = '/cars/lancer.jpg'  WHERE id = 'rent_madoub_lancer';
UPDATE "RentalCar" SET imageUrl = '/cars/sunny.jpg'   WHERE id = 'rent_zaimour_sunny';
UPDATE "RentalCar" SET imageUrl = '/cars/pegas.jpg'   WHERE id = 'rent_zaimour_pegas';
UPDATE "RentalCar" SET imageUrl = '/cars/civic.jpg'   WHERE id = 'rent_karbabad_civic';
UPDATE "RentalCar" SET imageUrl = '/cars/yaris.jpg'   WHERE id = 'rent_karbabad_yaris';
UPDATE "RentalCar" SET imageUrl = '/cars/mgzs.jpg'    WHERE id = 'rent_karbabad_mgzs';
