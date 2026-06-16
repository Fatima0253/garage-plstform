-- Loremflickr is working again (was returning 500 earlier, now serves images
-- via a 302 redirect). User preferred the original themed photos, so put
-- them back exactly as they were in migrations 0005 and 0006.

UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/garage,workshop,mechanic?lock=11'
  WHERE id = 'seed_garage_madoub';
UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/garage,workshop,car?lock=12'
  WHERE id = 'seed_garage_zaimour';
UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/garage,auto,repair?lock=13'
  WHERE id = 'seed_garage_karbabad';
UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/car,window,tinting?lock=17'
  WHERE id = 'seed_garage_riffa';
UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/garage,auto,repair,workshop?lock=18'
  WHERE id = 'seed_garage_mascot';
UPDATE "Garage" SET imageUrl = 'https://loremflickr.com/800/450/garage,mechanic,car,workshop?lock=19'
  WHERE id = 'seed_garage_abuawn';
