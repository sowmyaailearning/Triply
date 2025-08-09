/*
  # Add trip_type column to trips table

  1. New Columns
    - `trip_type` (text, default 'leisure')
      - Stores the type of trip (leisure, adventure, business, etc.)

  2. Changes
    - Add trip_type column to existing trips table
    - Set default value for existing records
    - Allow for different trip planning based on type

  3. Notes
    - Non-destructive operation
    - Backwards compatible
    - Handles existing data gracefully
*/

-- Add trip_type column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'trips' AND column_name = 'trip_type'
  ) THEN
    ALTER TABLE trips ADD COLUMN trip_type text DEFAULT 'leisure';
  END IF;
END $$;

-- Update any existing trips that might have NULL trip_type
UPDATE trips 
SET trip_type = 'leisure' 
WHERE trip_type IS NULL;