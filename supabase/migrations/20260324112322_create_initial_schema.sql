/*
  # Initial Schema Setup for Study Tools Hub
  
  1. New Tables
    - `user_profiles`
      - `id` (uuid, primary key) - User ID from auth.users
      - `display_name` (text) - User's display name
      - `email` (text) - User's email address
      - `photo_url` (text) - Profile photo URL
      - `role` (text) - User role (admin/user)
      - `created_at` (timestamp) - Account creation timestamp
      - `updated_at` (timestamp) - Last update timestamp
    
    - `user_downloads`
      - `id` (uuid, primary key) - Unique download ID
      - `user_id` (uuid, foreign key) - Reference to user_profiles
      - `tool_name` (text) - Name of the tool used
      - `file_name` (text) - Generated file name
      - `downloaded_at` (timestamp) - Download timestamp
    
    - `notices`
      - `id` (uuid, primary key) - Unique notice ID
      - `content` (text) - Notice content/message
      - `type` (text) - Notice type (info/warning/success)
      - `active` (boolean) - Whether notice is currently active
      - `created_at` (timestamp) - Notice creation timestamp
      - `updated_at` (timestamp) - Last update timestamp
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for admins to manage notices
    - Add policy for public read access to active notices
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  email text NOT NULL,
  photo_url text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create user_downloads table
CREATE TABLE IF NOT EXISTS user_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  tool_name text NOT NULL,
  file_name text NOT NULL,
  downloaded_at timestamptz NOT NULL DEFAULT now()
);

-- Create notices table
CREATE TABLE IF NOT EXISTS notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success')),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'user');

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND (role = (SELECT role FROM user_profiles WHERE id = auth.uid()) OR auth.uid() IN (SELECT id FROM user_profiles WHERE role = 'admin')));

CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for user_downloads
CREATE POLICY "Users can view own downloads"
  ON user_downloads FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own downloads"
  ON user_downloads FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all downloads"
  ON user_downloads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for notices
CREATE POLICY "Anyone can view active notices"
  ON notices FOR SELECT
  TO anon, authenticated
  USING (active = true);

CREATE POLICY "Admins can manage notices"
  ON notices FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_downloads_user_id ON user_downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_user_downloads_downloaded_at ON user_downloads(downloaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_notices_active ON notices(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_notices_created_at ON notices(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at columns
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notices_updated_at ON notices;
CREATE TRIGGER update_notices_updated_at
  BEFORE UPDATE ON notices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default welcome notice
INSERT INTO notices (content, type, active)
VALUES 
  ('Welcome to Study Tools Hub! 🎓 Your one-stop solution for all student tools.', 'info', true),
  ('New AI Resume Improver tool launched! Try it now.', 'success', true)
ON CONFLICT DO NOTHING;