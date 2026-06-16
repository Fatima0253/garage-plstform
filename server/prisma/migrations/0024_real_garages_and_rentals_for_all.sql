-- Three things in one migration:
--  1. Replace كراج أبو عون (no public info) with Autolines, a verified
--     Salmabad German-car specialist.
--  2. Give every garage a rental fleet (some had none).
--  3. Make sure every garage has a multi-service catalog (Sun-Tech only had
--     window tinting). INSERT OR IGNORE skips any (garage, service) pair the
--     garage already offers.

-- 1. Abu Awn → Autolines
UPDATE "Garage" SET
  name = 'Autolines - أوتولاينز (German Car Specialists)',
  description = 'Independent specialist for Audi, VW, SEAT and Škoda in Salmabad — diagnostics, electrical and full mechanical work. Trusted across the Kingdom for European brands.',
  address = 'Salmabad Industrial Area, Block 704',
  area = 'Salmabad',
  phone = '+973 1740 0200',
  offersRentals = 1
WHERE id = 'seed_garage_abuawn';

-- 2. Enable rentals everywhere
UPDATE "Garage" SET offersRentals = 1 WHERE id LIKE 'seed_garage_%';

-- 3. Sun-Tech extra services
INSERT OR IGNORE INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_suntech_battery', 'seed_garage_riffa', 'svc_battery',    25, 30, 1),
  ('gs_suntech_oil',     'seed_garage_riffa', 'svc_oil_change', 15, 45, 1),
  ('gs_suntech_elec',    'seed_garage_riffa', 'svc_electrical', 28, 60, 1);

-- 4. Mascot Gate extra services (skip any it already has)
INSERT OR IGNORE INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_mascot_brake',    'seed_garage_mascot', 'svc_brake_service',  35, 90, 1),
  ('gs_mascot_ac',       'seed_garage_mascot', 'svc_ac_service',     25, 60, 1),
  ('gs_mascot_align',    'seed_garage_mascot', 'svc_wheel_align',    18, 60, 1);

-- 5. Replace Abu Awn → Autolines services
DELETE FROM "GarageService" WHERE garageId = 'seed_garage_abuawn';
INSERT INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_autolines_diag',  'seed_garage_abuawn', 'svc_diagnostics',  22, 45, 1),
  ('gs_autolines_elec',  'seed_garage_abuawn', 'svc_electrical',   35, 90, 1),
  ('gs_autolines_batt',  'seed_garage_abuawn', 'svc_battery',      28, 30, 1),
  ('gs_autolines_oil',   'seed_garage_abuawn', 'svc_oil_change',   18, 45, 1),
  ('gs_autolines_brake', 'seed_garage_abuawn', 'svc_brake_service',40, 90, 1),
  ('gs_autolines_tune',  'seed_garage_abuawn', 'svc_tune_up',      55, 120,1);

-- 6. Rentals for the three garages that had none.
INSERT OR IGNORE INTO "RentalCar" (id, garageId, make, model, year, dailyRateBhd, imageUrl, available) VALUES
  ('rent_suntech_yaris',   'seed_garage_riffa',  'Toyota',  'Yaris',  2022, 12, '/cars/yaris.jpg',   1),
  ('rent_suntech_pegas',   'seed_garage_riffa',  'Kia',     'Pegas',  2023, 10, '/cars/pegas.jpg',   1),
  ('rent_mascot_civic',    'seed_garage_mascot', 'Honda',   'Civic',  2023, 15, '/cars/civic.jpg',   1),
  ('rent_mascot_elantra',  'seed_garage_mascot', 'Hyundai', 'Elantra',2023, 15, '/cars/elantra.jpg', 1),
  ('rent_mascot_sunny',    'seed_garage_mascot', 'Nissan',  'Sunny',  2022, 10, '/cars/sunny.jpg',   1),
  ('rent_autolines_corolla','seed_garage_abuawn','Toyota',  'Corolla',2022, 13, '/cars/corolla.jpg', 1),
  ('rent_autolines_accent', 'seed_garage_abuawn','Hyundai', 'Accent', 2012,  5, '/cars/accent.jpg',  1),
  ('rent_autolines_lancer', 'seed_garage_abuawn','Mitsubishi','Lancer',2016, 9, '/cars/lancer.jpg',  1);
