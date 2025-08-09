/*
  # Fix RLS policies for related tables

  1. Security Changes
    - Update RLS policies for itinerary_days table
    - Update RLS policies for itinerary_activities table
    - Allow anonymous access during development

  2. Tables Updated
    - itinerary_days
    - itinerary_activities
*/

-- Fix itinerary_days policies
DROP POLICY IF EXISTS "Users can insert own day itineraries" ON itinerary_days;
DROP POLICY IF EXISTS "Users can read own day itineraries" ON itinerary_days;
DROP POLICY IF EXISTS "Users can update own day itineraries" ON itinerary_days;
DROP POLICY IF EXISTS "Users can delete own day itineraries" ON itinerary_days;

CREATE POLICY "Allow anonymous day itinerary creation"
  ON itinerary_days
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous day itinerary reading"
  ON itinerary_days
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous day itinerary updates"
  ON itinerary_days
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anonymous day itinerary deletion"
  ON itinerary_days
  FOR DELETE
  TO anon
  USING (true);

-- Also allow authenticated users for itinerary_days
CREATE POLICY "Allow authenticated day itinerary creation"
  ON itinerary_days
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated day itinerary reading"
  ON itinerary_days
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated day itinerary updates"
  ON itinerary_days
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated day itinerary deletion"
  ON itinerary_days
  FOR DELETE
  TO authenticated
  USING (true);

-- Fix itinerary_activities policies
DROP POLICY IF EXISTS "Users can insert own activities" ON itinerary_activities;
DROP POLICY IF EXISTS "Users can read all activities" ON itinerary_activities;
DROP POLICY IF EXISTS "Users can update activities" ON itinerary_activities;
DROP POLICY IF EXISTS "Users can delete activities" ON itinerary_activities;

CREATE POLICY "Allow anonymous activity creation"
  ON itinerary_activities
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous activity reading"
  ON itinerary_activities
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous activity updates"
  ON itinerary_activities
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anonymous activity deletion"
  ON itinerary_activities
  FOR DELETE
  TO anon
  USING (true);

-- Also allow authenticated users for itinerary_activities
CREATE POLICY "Allow authenticated activity creation"
  ON itinerary_activities
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated activity reading"
  ON itinerary_activities
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated activity updates"
  ON itinerary_activities
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated activity deletion"
  ON itinerary_activities
  FOR DELETE
  TO authenticated
  USING (true);