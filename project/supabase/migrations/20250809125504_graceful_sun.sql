/*
  # Add group_size column to trips table

  1. Changes
    - Add `group_size` column to `trips` table
    - Set default value to 1 for existing records
    - Allow NULL values for flexibility

  2. Notes
    - This column will store the number of travelers for each trip
    - Used for budget calculations and itinerary planning
*/

-- Add group_size column to trips table
ALTER TABLE trips ADD COLUMN IF NOT EXISTS group_size integer DEFAULT 1;

-- Update existing records to have a default group size of 1
UPDATE trips SET group_size = 1 WHERE group_size IS NULL;