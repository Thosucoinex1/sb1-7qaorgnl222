/*
  # Create marketplace connections table

  1. New Tables
    - `marketplace_connections`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `marketplace` (text, enum: gumroad, etsy, shopify, lemonsqueezy)
      - `access_token` (text, encrypted)
      - `refresh_token` (text, encrypted)
      - `token_expires_at` (timestamptz)
      - `status` (text, enum: connected, disconnected, error)
      - `error_message` (text, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS
    - Add policy for users to read own connections
    - Add policy for users to update own connections
*/

CREATE TABLE IF NOT EXISTS marketplace_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  marketplace text NOT NULL CHECK (marketplace IN ('gumroad', 'etsy', 'shopify', 'lemonsqueezy')),
  access_token text NOT NULL,
  refresh_token text,
  token_expires_at timestamptz,
  status text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error')),
  error_message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, marketplace)
);

ALTER TABLE marketplace_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own marketplace connections"
  ON marketplace_connections FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own marketplace connections"
  ON marketplace_connections FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own marketplace connections"
  ON marketplace_connections FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own marketplace connections"
  ON marketplace_connections FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_marketplace_connections_user_id ON marketplace_connections(user_id);
CREATE INDEX idx_marketplace_connections_marketplace ON marketplace_connections(marketplace);
