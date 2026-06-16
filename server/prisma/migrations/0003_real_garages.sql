-- Add imageUrl to Garage
ALTER TABLE "Garage" ADD COLUMN "imageUrl" TEXT;

-- Create RentalCar
CREATE TABLE "RentalCar" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "garageId" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "dailyRateBhd" REAL NOT NULL,
    "imageUrl" TEXT,
    "available" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "RentalCar_garageId_fkey" FOREIGN KEY ("garageId") REFERENCES "Garage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "RentalCar_garageId_idx" ON "RentalCar"("garageId");

-- ───── Seed garage-owner users ─────
-- These users own demo garages but cannot sign in (no Account row).
INSERT INTO "User" (id, name, email, emailVerified, role, createdAt, updatedAt) VALUES
  ('seed_owner_madoub',    'Hussein Al-Madoub', 'owner.madoub@example.bh',   1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_zaimour',   'Al-Zaimour Owner',  'owner.zaimour@example.bh',  1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_karbabad',  'Karbabad Owner',    'owner.karbabad@example.bh', 1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_riffa',     'Riffa Motors Owner','owner.riffa@example.bh',    1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_salmabad',  'Salmabad Owner',    'owner.salmabad@example.bh', 1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('seed_owner_hidd',      'Hidd Quick Owner',  'owner.hidd@example.bh',     1, 'GARAGE_OWNER', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ───── Seed garages ─────
INSERT INTO "Garage" (id, ownerId, name, description, address, area, phone, imageUrl, rating, reviewCount, pickupRadiusKm, offersPickup, offersRentals, verified, createdAt, updatedAt) VALUES
  ('seed_garage_madoub',
   'seed_owner_madoub',
   'كراج حسين المدوب',
   'Family-run garage in Sitra specializing in full maintenance, AC and bodywork. Pickup and rentals available.',
   'Sitra Industrial Area, Road 25',
   'Sitra',
   '+973 1773 1100',
   'https://picsum.photos/seed/madoub-garage/800/450',
   4.7, 0, 15, 1, 1, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  ('seed_garage_zaimour',
   'seed_owner_zaimour',
   'كراج الزيمور',
   'Engine, diagnostics and electrical specialists. Known for accurate fault-finding and quick turnaround.',
   'Ma''ameer, Block 642, Avenue 12',
   'Ma''ameer',
   '+973 1772 4400',
   'https://picsum.photos/seed/zaimour-garage/800/450',
   4.6, 0, NULL, 0, 1, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  ('seed_garage_karbabad',
   'seed_owner_karbabad',
   'Karbabad Auto Center',
   'Full-service workshop near the Manama corniche. Mechanical, electrical and bodywork all under one roof.',
   'Karbabad, Road 4101',
   'Manama',
   '+973 1729 8800',
   'https://picsum.photos/seed/karbabad-garage/800/450',
   4.4, 0, 20, 1, 1, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  ('seed_garage_riffa',
   'seed_owner_riffa',
   'Riffa Motors',
   'Maintenance and bodywork in East Riffa, popular with daily commuters.',
   'East Riffa, Avenue 22',
   'Riffa',
   '+973 1766 5500',
   'https://picsum.photos/seed/riffa-garage/800/450',
   4.2, 0, 12, 1, 0, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  ('seed_garage_salmabad',
   'seed_owner_salmabad',
   'Salmabad Diagnostic Garage',
   'Electrical and diagnostic specialists in Salmabad industrial area. 24/7 emergency towing available.',
   'Salmabad, Road 71',
   'Salmabad',
   '+973 1740 0200',
   'https://picsum.photos/seed/salmabad-garage/800/450',
   4.5, 0, 25, 1, 1, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  ('seed_garage_hidd',
   'seed_owner_hidd',
   'Hidd Quick Service',
   'Fast oil, tire and battery service for Hidd and Muharraq drivers.',
   'Hidd, Avenue 13',
   'Hidd',
   '+973 1734 9900',
   'https://picsum.photos/seed/hidd-garage/800/450',
   4.0, 0, NULL, 0, 0, 1,
   CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ───── Working hours (Sat–Thu 8–20, Fri closed or short) ─────
-- dayOfWeek: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
-- openMin/closeMin in minutes from 00:00
INSERT INTO "WorkingHour" (id, garageId, dayOfWeek, openMin, closeMin) VALUES
  -- Madoub: open every day 8-20, Fri 14-20
  ('wh_madoub_0','seed_garage_madoub',0,480,1200),
  ('wh_madoub_1','seed_garage_madoub',1,480,1200),
  ('wh_madoub_2','seed_garage_madoub',2,480,1200),
  ('wh_madoub_3','seed_garage_madoub',3,480,1200),
  ('wh_madoub_4','seed_garage_madoub',4,480,1200),
  ('wh_madoub_5','seed_garage_madoub',5,840,1200),
  ('wh_madoub_6','seed_garage_madoub',6,480,1200),
  -- Zaimour: 7-19 daily, closed Fri
  ('wh_zaimour_0','seed_garage_zaimour',0,420,1140),
  ('wh_zaimour_1','seed_garage_zaimour',1,420,1140),
  ('wh_zaimour_2','seed_garage_zaimour',2,420,1140),
  ('wh_zaimour_3','seed_garage_zaimour',3,420,1140),
  ('wh_zaimour_4','seed_garage_zaimour',4,420,1140),
  ('wh_zaimour_6','seed_garage_zaimour',6,420,1140),
  -- Karbabad: 8-22 daily, Fri 16-22
  ('wh_karbabad_0','seed_garage_karbabad',0,480,1320),
  ('wh_karbabad_1','seed_garage_karbabad',1,480,1320),
  ('wh_karbabad_2','seed_garage_karbabad',2,480,1320),
  ('wh_karbabad_3','seed_garage_karbabad',3,480,1320),
  ('wh_karbabad_4','seed_garage_karbabad',4,480,1320),
  ('wh_karbabad_5','seed_garage_karbabad',5,960,1320),
  ('wh_karbabad_6','seed_garage_karbabad',6,480,1320),
  -- Riffa: 8-19 daily, closed Fri
  ('wh_riffa_0','seed_garage_riffa',0,480,1140),
  ('wh_riffa_1','seed_garage_riffa',1,480,1140),
  ('wh_riffa_2','seed_garage_riffa',2,480,1140),
  ('wh_riffa_3','seed_garage_riffa',3,480,1140),
  ('wh_riffa_4','seed_garage_riffa',4,480,1140),
  ('wh_riffa_6','seed_garage_riffa',6,480,1140),
  -- Salmabad: 24/7
  ('wh_salmabad_0','seed_garage_salmabad',0,0,1440),
  ('wh_salmabad_1','seed_garage_salmabad',1,0,1440),
  ('wh_salmabad_2','seed_garage_salmabad',2,0,1440),
  ('wh_salmabad_3','seed_garage_salmabad',3,0,1440),
  ('wh_salmabad_4','seed_garage_salmabad',4,0,1440),
  ('wh_salmabad_5','seed_garage_salmabad',5,0,1440),
  ('wh_salmabad_6','seed_garage_salmabad',6,0,1440),
  -- Hidd: 7-13 and morning only, Fri closed
  ('wh_hidd_0','seed_garage_hidd',0,420,780),
  ('wh_hidd_1','seed_garage_hidd',1,420,780),
  ('wh_hidd_2','seed_garage_hidd',2,420,780),
  ('wh_hidd_3','seed_garage_hidd',3,420,780),
  ('wh_hidd_4','seed_garage_hidd',4,420,780),
  ('wh_hidd_6','seed_garage_hidd',6,420,780);

-- ───── Service offerings (priceBhd, durationMinutes) ─────
INSERT INTO "GarageService" (id, garageId, serviceId, priceBhd, durationMinutes, active) VALUES
  -- Madoub
  ('gs_madoub_oil',    'seed_garage_madoub', 'svc_oil_change',    15, 45, 1),
  ('gs_madoub_brake',  'seed_garage_madoub', 'svc_brake_service', 35, 90, 1),
  ('gs_madoub_ac',     'seed_garage_madoub', 'svc_ac_service',    25, 60, 1),
  ('gs_madoub_tire',   'seed_garage_madoub', 'svc_tire_change',   12, 45, 1),
  ('gs_madoub_align',  'seed_garage_madoub', 'svc_wheel_align',   18, 60, 1),
  ('gs_madoub_body',   'seed_garage_madoub', 'svc_bodywork',     180, 480,1),
  -- Zaimour
  ('gs_zaimour_oil',   'seed_garage_zaimour','svc_oil_change',    14, 45, 1),
  ('gs_zaimour_tune',  'seed_garage_zaimour','svc_tune_up',       55, 120,1),
  ('gs_zaimour_diag',  'seed_garage_zaimour','svc_diagnostics',   20, 45, 1),
  ('gs_zaimour_elec',  'seed_garage_zaimour','svc_electrical',    30, 90, 1),
  ('gs_zaimour_batt',  'seed_garage_zaimour','svc_battery',       28, 30, 1),
  -- Karbabad
  ('gs_karbabad_oil',  'seed_garage_karbabad','svc_oil_change',   16, 45, 1),
  ('gs_karbabad_brake','seed_garage_karbabad','svc_brake_service',38, 90, 1),
  ('gs_karbabad_diag', 'seed_garage_karbabad','svc_diagnostics',  22, 45, 1),
  ('gs_karbabad_body', 'seed_garage_karbabad','svc_bodywork',    200, 480,1),
  ('gs_karbabad_dent', 'seed_garage_karbabad','svc_dent',         60, 180,1),
  ('gs_karbabad_ac',   'seed_garage_karbabad','svc_ac_service',   28, 60, 1),
  -- Riffa
  ('gs_riffa_oil',     'seed_garage_riffa',  'svc_oil_change',    13, 45, 1),
  ('gs_riffa_brake',   'seed_garage_riffa',  'svc_brake_service', 32, 90, 1),
  ('gs_riffa_tune',    'seed_garage_riffa',  'svc_tune_up',       50, 120,1),
  ('gs_riffa_body',    'seed_garage_riffa',  'svc_bodywork',     170, 480,1),
  -- Salmabad
  ('gs_salmabad_diag', 'seed_garage_salmabad','svc_diagnostics',  18, 45, 1),
  ('gs_salmabad_elec', 'seed_garage_salmabad','svc_electrical',   32, 90, 1),
  ('gs_salmabad_batt', 'seed_garage_salmabad','svc_battery',      26, 30, 1),
  ('gs_salmabad_tow',  'seed_garage_salmabad','svc_towing',       25, 60, 1),
  ('gs_salmabad_oil',  'seed_garage_salmabad','svc_oil_change',   15, 45, 1),
  -- Hidd
  ('gs_hidd_oil',      'seed_garage_hidd',   'svc_oil_change',    12, 30, 1),
  ('gs_hidd_tire',     'seed_garage_hidd',   'svc_tire_change',   10, 30, 1),
  ('gs_hidd_batt',     'seed_garage_hidd',   'svc_battery',       24, 25, 1);

-- ───── Rental cars (only for garages that offerRentals) ─────
INSERT INTO "RentalCar" (id, garageId, make, model, year, dailyRateBhd, imageUrl, available) VALUES
  -- Madoub
  ('rent_madoub_corolla', 'seed_garage_madoub', 'Toyota',     'Corolla', 2022, 12, 'https://picsum.photos/seed/corolla-22/800/500', 1),
  ('rent_madoub_elantra', 'seed_garage_madoub', 'Hyundai',    'Elantra', 2023, 13, 'https://picsum.photos/seed/elantra-23/800/500', 1),
  ('rent_madoub_lancer',  'seed_garage_madoub', 'Mitsubishi', 'Lancer',  2021, 11, 'https://picsum.photos/seed/lancer-21/800/500',  1),
  -- Zaimour
  ('rent_zaimour_sunny',  'seed_garage_zaimour','Nissan',     'Sunny',   2022, 10, 'https://picsum.photos/seed/sunny-22/800/500',   1),
  ('rent_zaimour_pegas',  'seed_garage_zaimour','Kia',        'Pegas',   2023, 11, 'https://picsum.photos/seed/pegas-23/800/500',   1),
  -- Karbabad
  ('rent_karbabad_civic', 'seed_garage_karbabad','Honda',     'Civic',   2023, 16, 'https://picsum.photos/seed/civic-23/800/500',   1),
  ('rent_karbabad_yaris', 'seed_garage_karbabad','Toyota',    'Yaris',   2022, 11, 'https://picsum.photos/seed/yaris-22/800/500',   1),
  ('rent_karbabad_mgzs',  'seed_garage_karbabad','MG',        'ZS',      2023, 15, 'https://picsum.photos/seed/mgzs-23/800/500',    1),
  -- Salmabad
  ('rent_salmabad_hilux', 'seed_garage_salmabad','Toyota',    'Hilux',   2022, 22, 'https://picsum.photos/seed/hilux-22/800/500',   1),
  ('rent_salmabad_accent','seed_garage_salmabad','Hyundai',   'Accent',  2023, 12, 'https://picsum.photos/seed/accent-23/800/500',  1);
