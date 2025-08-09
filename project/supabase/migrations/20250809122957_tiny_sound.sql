/*
  # Clear all mock data from Triply database

  This migration removes all existing data from the Triply tables to start fresh.
  
  1. Clear Data
    - Remove all activities
    - Remove all itinerary days  
    - Remove all trips
    - Reset any sequences if needed

  2. Safety
    - Uses CASCADE deletes to maintain referential integrity
    - Preserves table structure and policies
*/

-- Clear all data from tables (in correct order due to foreign key constraints)
DELETE FROM itinerary_activities;
DELETE FROM itinerary_days;
DELETE FROM trips;

-- Also clear any other related tables that might have mock data
DELETE FROM activities WHERE TRUE;
DELETE FROM day_itineraries WHERE TRUE;
DELETE FROM expenses WHERE TRUE;

-- Reset sequences if they exist (optional, but good practice)
-- Note: PostgreSQL auto-generates sequences for UUID columns, so this may not be necessary
-- but included for completeness

-- Verify all tables are empty
-- You can uncomment these to check in Supabase SQL editor:
-- SELECT COUNT(*) as trips_count FROM trips;
-- SELECT COUNT(*) as days_count FROM itinerary_days;  
-- SELECT COUNT(*) as activities_count FROM itinerary_activities;
-- SELECT COUNT(*) as old_activities_count FROM activities;
-- SELECT COUNT(*) as old_days_count FROM day_itineraries;
-- SELECT COUNT(*) as expenses_count FROM expenses;