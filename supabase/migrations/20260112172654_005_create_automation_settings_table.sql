/*
  # Create automation settings table

  1. New Tables
    - `automation_settings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key, unique)
      - `frequency` (text, enum with cron presets)
      - `custom_cron` (text, nullable)
      - `pricing_strategy` (text)
      - `discount_percentage` (integer)
      - `max_runs_per_day` (integer)
      - `enabled` (boolean)
      - `generate_per_run` (integer)
      - `niche_focus` (text)
      - `selected_niches` (text array)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS with user ownership
*/

CREATE TABLE IF NOT EXISTS automation_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  frequency text NOT NULL DEFAULT 'daily' CHECK (frequency IN ('manual', 'hourly', 'daily', 'weekly', 'every_3_days')),
  custom_cron text,
  pricing_strategy text NOT NULL DEFAULT 'fixed_discount' CHECK (pricing_strategy IN ('fixed_discount', 'variable', 'manual')),
  discount_percentage integer DEFAULT 10,
  max_runs_per_day integer DEFAULT 5,
  enabled boolean DEFAULT false,
  generate_per_run integer DEFAULT 2,
  niche_focus text DEFAULT 'trending' CHECK (niche_focus IN ('all', 'trending', 'selected')),
  selected_niches text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE automation_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own settings"
  ON automation_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON automation_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON automation_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_automation_settings_user_id ON automation_settings(user_id);
