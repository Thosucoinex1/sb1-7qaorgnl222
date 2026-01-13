/*
  # Create marketplace listings table

  1. New Tables
    - `marketplace_listings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `template_id` (uuid, foreign key to generated_templates)
      - `marketplace` (text, enum)
      - `marketplace_product_id` (text)
      - `marketplace_url` (text)
      - `title` (text)
      - `price` (decimal)
      - `currency` (text, default: USD)
      - `status` (text, enum: draft, published, delisted)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS with user ownership policies
*/

CREATE TABLE IF NOT EXISTS marketplace_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id uuid NOT NULL REFERENCES generated_templates(id) ON DELETE CASCADE,
  marketplace text NOT NULL CHECK (marketplace IN ('gumroad', 'etsy', 'shopify', 'lemonsqueezy')),
  marketplace_product_id text NOT NULL,
  marketplace_url text NOT NULL,
  title text NOT NULL,
  price decimal(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'delisted')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(template_id, marketplace)
);

ALTER TABLE marketplace_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own listings"
  ON marketplace_listings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own listings"
  ON marketplace_listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own listings"
  ON marketplace_listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own listings"
  ON marketplace_listings FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_marketplace_listings_user_id ON marketplace_listings(user_id);
CREATE INDEX idx_marketplace_listings_template_id ON marketplace_listings(template_id);
CREATE INDEX idx_marketplace_listings_marketplace ON marketplace_listings(marketplace);
CREATE INDEX idx_marketplace_listings_status ON marketplace_listings(status);
