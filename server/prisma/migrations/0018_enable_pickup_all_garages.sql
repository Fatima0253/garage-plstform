-- Enable home pickup on every seed garage so the booking page always shows
-- the option. Pickup radius defaults to 15 km for the ones that didn't have
-- one set, leaving any existing value untouched.

UPDATE "Garage"
SET offersPickup = 1,
    pickupRadiusKm = COALESCE(pickupRadiusKm, 15)
WHERE id LIKE 'seed_garage_%';
