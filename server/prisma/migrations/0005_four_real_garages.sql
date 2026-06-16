-- Final cut: keep only 4 real garages with user-verified data.
-- Madoub, Zaimoor, Karawan, Sun-Tech (Seef Mall).
-- Removes Autolines and SMS Custom Workshop (and their rentals/hours/services).
-- Replaces working hours with the user-provided split-shift schedules
-- (single row per day, outer range; lunch break noted in description).

-- ───── Add Window Tinting service for Sun-Tech ─────
INSERT INTO "Service" (id, name, category) VALUES
  ('svc_tinting', 'Window Tinting', 'BODYWORK');

-- ───── Remove Autolines + SMS (cascades to hours/services/rentals) ─────
DELETE FROM "Garage" WHERE id IN ('seed_garage_salmabad', 'seed_garage_hidd');
DELETE FROM "User"   WHERE id IN ('seed_owner_salmabad',  'seed_owner_hidd');

-- ───── 1. كراج حسين المدوب — Jidhafs, Road 2539, Block 1420B ─────
UPDATE "Garage" SET
  name = 'كراج حسين المدوب',
  description = 'Family-run auto repair workshop in Jidhafs. Open Saturday–Thursday in two shifts: 7:30 AM – 12:30 PM and 2:30 PM – 6:30 PM. Closed Fridays.',
  address = 'Road 2539, Block 1420B, Jidhafs',
  area = 'Jidhafs',
  phone = '+973 3946 6557',
  imageUrl = 'https://loremflickr.com/800/450/garage,workshop,mechanic?lock=11'
WHERE id = 'seed_garage_madoub';

DELETE FROM "WorkingHour" WHERE garageId = 'seed_garage_madoub';
INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_madoub_sat','seed_garage_madoub',6,450,1110),
  ('wh_madoub_sun','seed_garage_madoub',0,450,1110),
  ('wh_madoub_mon','seed_garage_madoub',1,450,1110),
  ('wh_madoub_tue','seed_garage_madoub',2,450,1110),
  ('wh_madoub_wed','seed_garage_madoub',3,450,1110),
  ('wh_madoub_thu','seed_garage_madoub',4,450,1110);

-- ───── 2. كراج الزيمور — Jidhafs, Road 2235 ─────
UPDATE "Garage" SET
  name = 'كراج الزيمور',
  description = 'Engine, diagnostics and electrical specialists in Jidhafs. Open Saturday–Thursday in two shifts: 7:00 AM – 12:00 PM and 3:00 PM – 6:00 PM. Closed Fridays.',
  address = 'Road 2235, Jidhafs',
  area = 'Jidhafs',
  phone = '+973 1755 3224',
  imageUrl = 'https://loremflickr.com/800/450/garage,workshop,car?lock=12'
WHERE id = 'seed_garage_zaimour';

DELETE FROM "WorkingHour" WHERE garageId = 'seed_garage_zaimour';
INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_zaimour_sat','seed_garage_zaimour',6,420,1080),
  ('wh_zaimour_sun','seed_garage_zaimour',0,420,1080),
  ('wh_zaimour_mon','seed_garage_zaimour',1,420,1080),
  ('wh_zaimour_tue','seed_garage_zaimour',2,420,1080),
  ('wh_zaimour_wed','seed_garage_zaimour',3,420,1080),
  ('wh_zaimour_thu','seed_garage_zaimour',4,420,1080);

-- ───── 3. كراج كروان — Salmabad, Block 712, Road 1205, Building 378 ─────
UPDATE "Garage" SET
  name = 'كراج كروان (Karawan Garage)',
  description = 'Full-service workshop in Salmabad, popular for everyday maintenance and bodywork. Open Saturday–Thursday in two shifts: 7:30 AM – 12:00 PM and 2:30 PM – 5:30 PM. Closed Fridays.',
  address = 'Workshop 4, Building 378, Road 1205, Block 712, Salmabad',
  area = 'Salmabad',
  phone = '+973 1778 5665',
  imageUrl = 'https://loremflickr.com/800/450/garage,auto,repair?lock=13'
WHERE id = 'seed_garage_karbabad';

DELETE FROM "WorkingHour" WHERE garageId = 'seed_garage_karbabad';
INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_karawan_sat','seed_garage_karbabad',6,450,1050),
  ('wh_karawan_sun','seed_garage_karbabad',0,450,1050),
  ('wh_karawan_mon','seed_garage_karbabad',1,450,1050),
  ('wh_karawan_tue','seed_garage_karbabad',2,450,1050),
  ('wh_karawan_wed','seed_garage_karbabad',3,450,1050),
  ('wh_karawan_thu','seed_garage_karbabad',4,450,1050);

-- ───── 4. سن تك البحرين — Seef Mall, ground floor, Gate 10 ─────
-- Different beast: a Seef Mall retailer that also offers car window tinting.
-- No pickup, no rentals, mall hours.
UPDATE "Garage" SET
  name = 'سن تك البحرين (Sun-Tech Bahrain)',
  description = 'Sun-Tech branch inside Seef Mall — car window tinting alongside electronics and accessories. Open daily on mall hours.',
  address = 'Seef Mall (Old), Ground Floor, Gate 10',
  area = 'Seef',
  phone = '+973 1758 1234',
  imageUrl = 'https://loremflickr.com/800/450/car,window,tinting?lock=17',
  offersPickup = 0,
  offersRentals = 0,
  pickupRadiusKm = NULL
WHERE id = 'seed_garage_riffa';

DELETE FROM "WorkingHour" WHERE garageId = 'seed_garage_riffa';
INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  ('wh_suntech_sat','seed_garage_riffa',6,600,1320),
  ('wh_suntech_sun','seed_garage_riffa',0,600,1320),
  ('wh_suntech_mon','seed_garage_riffa',1,600,1320),
  ('wh_suntech_tue','seed_garage_riffa',2,600,1320),
  ('wh_suntech_wed','seed_garage_riffa',3,600,1320),
  ('wh_suntech_thu','seed_garage_riffa',4,600,1320),
  ('wh_suntech_fri','seed_garage_riffa',5,840,1320);

-- Replace Sun-Tech's services with Window Tinting only
DELETE FROM "GarageService" WHERE garageId = 'seed_garage_riffa';
INSERT INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  ('gs_suntech_tint', 'seed_garage_riffa', 'svc_tinting', 25, 90, 1);

-- ───── Rental car images: better-themed photos ─────
-- (No rentals at Sun-Tech; Autolines rentals were deleted by Garage cascade.)
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/toyota,corolla,sedan?lock=21'    WHERE id = 'rent_madoub_corolla';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/hyundai,elantra,sedan?lock=22'   WHERE id = 'rent_madoub_elantra';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/mitsubishi,lancer,sedan?lock=23' WHERE id = 'rent_madoub_lancer';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/nissan,sunny,sedan?lock=24'      WHERE id = 'rent_zaimour_sunny';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/kia,pegas,sedan?lock=25'         WHERE id = 'rent_zaimour_pegas';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/honda,civic,sedan?lock=26'       WHERE id = 'rent_karbabad_civic';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/toyota,yaris,hatchback?lock=27'  WHERE id = 'rent_karbabad_yaris';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/mg,zs,suv?lock=28'               WHERE id = 'rent_karbabad_mgzs';
