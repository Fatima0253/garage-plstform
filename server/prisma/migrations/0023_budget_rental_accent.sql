-- Add a true budget option — an old Hyundai Accent at 5 BHD/day at كراج الزيمور,
-- so customers who want the cheapest possible daily rate have a fair option.

INSERT INTO "RentalCar" (id, garageId, make, model, year, dailyRateBhd, imageUrl, available) VALUES
  ('rent_zaimour_accent', 'seed_garage_zaimour', 'Hyundai', 'Accent', 2012, 5, '/cars/accent.jpg', 1);
