-- Services where the final price depends on a type/brand/grade chosen
-- with the garage (oil grade, brake-pad brand, tire size, etc.).
-- For these, the platform shows a starting price + a "decided at the garage" note.

ALTER TABLE "Service" ADD COLUMN "hasTypes" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Service" SET "hasTypes" = true WHERE id IN (
  'svc_oil_change',
  'svc_brake_service',
  'svc_tune_up',
  'svc_ac_service',
  'svc_electrical',
  'svc_battery',
  'svc_bodywork',
  'svc_dent',
  'svc_tire_change',
  'svc_tinting'
);
