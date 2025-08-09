/*
  # Create trip notes table

  1. New Tables
    - `trip_notes`
      - `id` (uuid, primary key)
      - `trip_id` (uuid, foreign key to trips)
      - `content` (text, note content)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `trip_notes` table
    - Add policies for authenticated users to manage their own trip notes
*/

CREATE TABLE IF NOT EXISTS trip_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid REFERENCES trips(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE trip_notes ENABLE ROW LEVEL SECURITY;

-- Users can read notes for trips they own
CREATE POLICY "Users can read own trip notes"
  ON trip_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.id = trip_notes.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Users can insert notes for trips they own
CREATE POLICY "Users can insert own trip notes"
  ON trip_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.id = trip_notes.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Users can update notes for trips they own
CREATE POLICY "Users can update own trip notes"
  ON trip_notes
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.id = trip_notes.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Users can delete notes for trips they own
CREATE POLICY "Users can delete own trip notes"
  ON trip_notes
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.id = trip_notes.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Allow anonymous users to manage notes (for demo purposes)
CREATE POLICY "Allow anonymous note management"
  ON trip_notes
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_trip_notes_updated_at 
  BEFORE UPDATE ON trip_notes 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();