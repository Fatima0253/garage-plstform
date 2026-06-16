-- Replace placeholder images with garage/car-themed Loremflickr photos
-- and correct garage names + addresses with real Bahrain locations
-- (sources: web search — Zaimoor in Jidhafs, Karawan in Salmabad Block 712,
--  Sun-Tech in Sitra, Autolines in Salmabad, SMS in Sitra Industrial).

UPDATE "Garage" SET
  name = 'كراج حسين المدوب',
  description = 'Family-run garage in Sitra Industrial Area. Full maintenance, AC and bodywork — and a small rental fleet for customers waiting on big jobs.',
  address = 'Sitra Industrial Area, Block 604',
  area = 'Sitra',
  phone = '+973 1773 1100',
  imageUrl = 'https://loremflickr.com/800/450/garage,workshop,mechanic?lock=11'
WHERE id = 'seed_garage_madoub';

UPDATE "Garage" SET
  name = 'كراج الزيمور',
  description = 'Engine, diagnostics and electrical specialists in Jidhafs (Al-Diyah). Known for accurate fault-finding and quick turnaround.',
  address = 'Jidhafs, Al-Diyah',
  area = 'Jidhafs',
  phone = '+973 1759 0044',
  imageUrl = 'https://loremflickr.com/800/450/garage,workshop,car?lock=12'
WHERE id = 'seed_garage_zaimour';

UPDATE "Garage" SET
  name = 'كراج كروان (Karawan Garage)',
  description = 'Full-service workshop in Salmabad, popular for everyday maintenance and bodywork. Pickup available across most of Bahrain.',
  address = 'Workshop 4, Building D 378, Road 1205, Block 712, Salmabad',
  area = 'Salmabad',
  phone = '+973 1778 5665',
  imageUrl = 'https://loremflickr.com/800/450/garage,auto,repair?lock=13'
WHERE id = 'seed_garage_karbabad';

UPDATE "Garage" SET
  name = 'كراج سن تك (Sun-Tech)',
  description = 'Maintenance, brakes and tune-ups in Sitra Industrial Area. Trusted by daily commuters across Sitra and Tubli.',
  address = 'Sitra Industrial Area, Road 21',
  area = 'Sitra',
  phone = '+973 1745 6777',
  imageUrl = 'https://loremflickr.com/800/450/mechanic,garage,workshop?lock=14'
WHERE id = 'seed_garage_riffa';

UPDATE "Garage" SET
  name = 'Autolines (German Car Specialists)',
  description = 'Salmabad''s independent Audi, VW, SEAT and Škoda specialist. Diagnostics, electrical and full mechanical work — 24/7 towing on call.',
  address = 'Salmabad Industrial Area, Highway exit 8',
  area = 'Salmabad',
  phone = '+973 1740 0200',
  imageUrl = 'https://loremflickr.com/800/450/garage,car,engine?lock=15'
WHERE id = 'seed_garage_salmabad';

UPDATE "Garage" SET
  name = 'SMS Custom Workshop',
  description = 'Restorations, custom paint and bodywork in Sitra Industrial Area. Serving racing and enthusiast clientele since 2009.',
  address = 'Sitra Industrial Area, Block 612',
  area = 'Sitra',
  phone = '+973 1773 8800',
  imageUrl = 'https://loremflickr.com/800/450/garage,paint,bodywork?lock=16'
WHERE id = 'seed_garage_hidd';

-- ───── Themed photos for rental cars ─────
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/toyota,corolla,sedan?lock=21' WHERE id = 'rent_madoub_corolla';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/hyundai,elantra,sedan?lock=22' WHERE id = 'rent_madoub_elantra';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/mitsubishi,lancer,car?lock=23' WHERE id = 'rent_madoub_lancer';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/nissan,sunny,car?lock=24'    WHERE id = 'rent_zaimour_sunny';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/kia,sedan,car?lock=25'       WHERE id = 'rent_zaimour_pegas';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/honda,civic,sedan?lock=26'   WHERE id = 'rent_karbabad_civic';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/toyota,yaris,hatchback?lock=27' WHERE id = 'rent_karbabad_yaris';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/suv,crossover,car?lock=28'   WHERE id = 'rent_karbabad_mgzs';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/toyota,hilux,pickup?lock=29' WHERE id = 'rent_salmabad_hilux';
UPDATE "RentalCar" SET imageUrl = 'https://loremflickr.com/800/500/hyundai,accent,sedan?lock=30' WHERE id = 'rent_salmabad_accent';
