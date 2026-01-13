/*
  # Create pricing history table

  1. New Tables
    - `pricing_history`
      - `id` (uuid, primary key)
      - `niche` (text)
      - `marketplace` (text)
      - `avg_price` (decimal)
      - `median_price` (decimal)
      - `min_price` (decimal)
      - `max_price` (decimal)
      - `sample_size` (integer)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS - allow authenticated to read all pricing data
*/

CREATE TABLE IF NOT EXISTS pricing_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  niche text NOT NULL,
  marketplace text NOT NULL CHECK (marketplace IN ('gumroad', 'etsy', 'shopify', 'lemonsqueezy')),
  avg_price decimal(10, 2) NOT NULL,
  median_price decimal(10, 2),
  min_price decimal(10, 2),
  max_price decimal(10, 2),
  sample_size integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pricing_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view pricing history"
  ON pricing_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Service role can insert pricing data"
  ON pricing_history FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE INDEX idx_pricing_history_niche_marketplace ON pricing_history(niche, marketplace);
CREATE INDEX idx_pricing_history_created_at ON pricing_history(created_at DESC);
