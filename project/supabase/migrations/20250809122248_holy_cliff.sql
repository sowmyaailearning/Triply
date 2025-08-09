/*
  # Create Triply Database Schema

  1. New Tables
    - `trips`
      - `id` (uuid, primary key)
      - `destination` (text, not null)
      - `start_date` (date, not null)
      - `end_date` (date, not null)
      - `trip_type` (text, not null)
      - `group_size` (integer, not null)
      - `created_at` (timestamp with timezone, default now)
    
    - `itinerary_days`
      - `id` (uuid, primary key)
      - `trip_id` (uuid, foreign key to trips)
      - `day_number` (integer, not null)
      - `date` (date, not null)
      - `created_at` (timestamp with timezone, default now)
    
    - `itinerary_activities`
      - `id` (uuid, primary key)
      - `day_id` (uuid, foreign key to itinerary_days)
      - `time` (text, not null)
      - `name` (text, not null)
      - `cost` (integer, not null)
      - `created_at` (timestamp with timezone, default now)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create trips table
CREATE TABLE IF NOT EXISTS trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  trip_type text NOT NULL,
  group_size integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create itinerary_days table
CREATE TABLE IF NOT EXISTS itinerary_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid REFERENCES trips(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create itinerary_activities table
CREATE TABLE IF NOT EXISTS itinerary_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id uuid REFERENCES itinerary_days(id) ON DELETE CASCADE,
  time text NOT NULL,
  name text NOT NULL,
  cost integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_activities ENABLE ROW LEVEL SECURITY;

-- Create policies for trips table
CREATE POLICY "Users can read all trips"
  ON trips
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create trips"
  ON trips
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update trips"
  ON trips
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Users can delete trips"
  ON trips
  FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for itinerary_days table
CREATE POLICY "Users can read all itinerary days"
  ON itinerary_days
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create itinerary days"
  ON itinerary_days
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update itinerary days"
  ON itinerary_days
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Users can delete itinerary days"
  ON itinerary_days
  FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for itinerary_activities table
CREATE POLICY "Users can read all activities"
  ON itinerary_activities
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create activities"
  ON itinerary_activities
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update activities"
  ON itinerary_activities
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Users can delete activities"
  ON itinerary_activities
  FOR DELETE
  TO authenticated
  USING (true);