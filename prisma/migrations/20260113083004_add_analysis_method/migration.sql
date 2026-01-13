-- Add analysis method tracking to Review table
ALTER TABLE "Review" ADD COLUMN "analysisMethod" TEXT;
ALTER TABLE "Review" ADD COLUMN "analysisError" TEXT;