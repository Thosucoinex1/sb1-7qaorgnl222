/*
  # Create generated templates table

  1. New Tables
    - `generated_templates`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `niche` (text)
      - `cms_platform` (text, enum: wordpress, html-tailwind, shopify, framer)
      - `title` (text)
      - `description` (text)
      - `zip_file_path` (text)
      - `zip_file_size` (bigint)
      - `preview_image_path` (text)
      - `preview_images` (text array)
      - `generation_prompt` (text)
      - `ai_model` (text, enum: gpt-4, claude-3-opus)
      - `status` (text, enum: generated, published, failed)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS
    - Add policies for users to manage own templates
*/

CREATE TABLE IF NOT EXISTS generated_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  niche text NOT NULL,
  cms_platform text NOT NULL CHECK (cms_platform IN ('wordpress', 'html-tailwind', 'shopify', 'framer')),
  title text NOT NULL,
  description text,
  zip_file_path text NOT NULL,
  zip_file_size bigint,
  preview_image_path text,
  preview_images text[] DEFAULT ARRAY[]::text[],
  generation_prompt text,
  ai_model text DEFAULT 'gpt-4' CHECK (ai_model IN ('gpt-4', 'claude-3-opus')),
  status text NOT NULL DEFAULT 'generated' CHECK (status IN ('generated', 'published', 'failed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE generated_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own templates"
  ON generated_templates FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own templates"
  ON generated_templates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON generated_templates FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON generated_templates FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_generated_templates_user_id ON generated_templates(user_id);
CREATE INDEX idx_generated_templates_niche ON generated_templates(niche);
CREATE INDEX idx_generated_templates_cms_platform ON generated_templates(cms_platform);
CREATE INDEX idx_generated_templates_status ON generated_templates(status);
