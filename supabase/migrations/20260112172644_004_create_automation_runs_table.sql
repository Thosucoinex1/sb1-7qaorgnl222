/*
  # Create automation runs table

  1. New Tables
    - `automation_runs`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `start_time` (timestamptz)
      - `end_time` (timestamptz, nullable)
      - `status` (text, enum: running, completed, failed, paused)
      - `templates_generated` (integer, default: 0)
      - `listings_created` (integer, default: 0)
      - `errors` (text array)
      - `log_data` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS with user ownership policies
*/

CREATE TABLE IF NOT EXISTS automation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_time timestamptz NOT NULL DEFAULT now(),
  end_time timestamptz,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'paused')),
  templates_generated integer NOT NULL DEFAULT 0,
  listings_created integer NOT NULL DEFAULT 0,
  errors text[] DEFAULT ARRAY[]::text[],
  log_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE automation_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own automation runs"
  ON automation_runs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own automation runs"
  ON automation_runs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own automation runs"
  ON automation_runs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_automation_runs_user_id ON automation_runs(user_id);
CREATE INDEX idx_automation_runs_status ON automation_runs(status);
CREATE INDEX idx_automation_runs_start_time ON automation_runs(start_time DESC);
