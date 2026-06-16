-- Loremflickr is returning 500 errors as of 2026-06-02 — swap garage
-- images to locally-hosted Wikipedia photos so the cards always render.

UPDATE "Garage" SET imageUrl = '/garages/workshop1.jpg' WHERE id = 'seed_garage_madoub';
UPDATE "Garage" SET imageUrl = '/garages/service.jpg'   WHERE id = 'seed_garage_zaimour';
UPDATE "Garage" SET imageUrl = '/garages/repair.jpg'    WHERE id = 'seed_garage_karbabad';
UPDATE "Garage" SET imageUrl = '/garages/mechanic.jpg'  WHERE id = 'seed_garage_abuawn';
UPDATE "Garage" SET imageUrl = '/garages/tire.jpg'      WHERE id = 'seed_garage_mascot';
UPDATE "Garage" SET imageUrl = '/garages/shopfront.jpg' WHERE id = 'seed_garage_riffa';
