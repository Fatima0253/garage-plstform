-- Loremflickr is flaky — returns 500 unpredictably so cards intermittently
-- show broken images. Switch garage photos to high-quality Wikimedia Commons
-- photos of modern auto repair shops, downloaded into client/public/garages/.

UPDATE "Garage" SET imageUrl = '/garages/lift.jpg'     WHERE id = 'seed_garage_madoub';     -- modern car lift
UPDATE "Garage" SET imageUrl = '/garages/tools.jpg'    WHERE id = 'seed_garage_zaimour';    -- diagnostics workshop
UPDATE "Garage" SET imageUrl = '/garages/kwikfit1.jpg' WHERE id = 'seed_garage_karbabad';   -- Karawan: busy modern shop
UPDATE "Garage" SET imageUrl = '/garages/mechshop.jpg' WHERE id = 'seed_garage_abuawn';     -- Abu Awn: mechanic workshop
UPDATE "Garage" SET imageUrl = '/garages/kwikfit2.jpg' WHERE id = 'seed_garage_mascot';     -- Mascot Gate: modern service center
UPDATE "Garage" SET imageUrl = '/garages/freds.jpg'    WHERE id = 'seed_garage_riffa';      -- Sun-Tech: shopfront
