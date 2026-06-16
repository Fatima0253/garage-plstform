-- Format every garage's name as "<Arabic> - <English>" so it's clearly bilingual.

UPDATE "Garage" SET name = 'كراج حسين المدوب - Hussein Al-Madoub Garage'   WHERE id = 'seed_garage_madoub';
UPDATE "Garage" SET name = 'كراج الزيمور - Al-Zaimour Garage'              WHERE id = 'seed_garage_zaimour';
UPDATE "Garage" SET name = 'كراج كروان - Karawan Garage'                   WHERE id = 'seed_garage_karbabad';
UPDATE "Garage" SET name = 'كراج أبو عون - Abu Awn Garage'                 WHERE id = 'seed_garage_abuawn';
UPDATE "Garage" SET name = 'كراج بوابة مسقط - Mascot Gate Garage'          WHERE id = 'seed_garage_mascot';
UPDATE "Garage" SET name = 'سن تك البحرين - Sun-Tech Bahrain'              WHERE id = 'seed_garage_riffa';
