-- Palier 3: add factor traceability columns to calculation_history
-- These columns are nullable so existing rows remain valid without backfill.

ALTER TABLE "calculation_history"
  ADD COLUMN IF NOT EXISTS "factorSource" TEXT,
  ADD COLUMN IF NOT EXISTS "externalFactorSnapshot" JSONB;
