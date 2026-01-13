/*
  # Create scan results table

  1. New Tables
    - `scan_results`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `marketplace` (text)
      - `niche` (text)
      - `products_count` (integer)
      - `avg_price` (decimal)
      - `price_range` (jsonb: {min, max})
      - `trending_score` (decimal)
      - `recent_sales_estimate` (integer)
      - `top_tags` (text array)
      - `competitors` (jsonb array)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS with user ownership
*/

CREATE TABLE IF NOT EXISTS scan_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  marketplace text NOT NULL CHECK (marketplace IN ('gumroad', 'etsy', 'shopify')),
  niche text NOT NULL,
  products_count integer DEFAULT 0,
  avg_price decimal(10, 2),
  price_range jsonb DEFAULT '{"min": 0, "max": 0}'::jsonb,
  trending_score decimal(5, 2) DEFAULT 0,
  recent_sales_estimate integer DEFAULT 0,
  top_tags text[] DEFAULT ARRAY[]::text[],
  competitors jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE scan_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own scan results"
  ON scan_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scan results"
  ON scan_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scan results"
  ON scan_results FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_scan_results_user_id ON scan_results(user_id);
CREATE INDEX idx_scan_results_marketplace ON scan_results(marketplace);
CREATE INDEX idx_scan_results_niche ON scan_results(niche);
CREATE INDEX idx_scan_results_created_at ON scan_results(created_at DESC);
