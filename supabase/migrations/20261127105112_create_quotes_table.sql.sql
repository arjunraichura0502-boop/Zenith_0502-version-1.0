/*
# Create quotes table for motivation library

1. New Tables
- `quotes` — stores curated motivational quotes with full attribution
  - id (uuid, primary key)
  - text (text, not null) — exact quote wording
  - author (text, not null) — attribution
  - source (text) — original source/work
  - source_url (text) — link to source if available
  - category (text, not null) — category tag
  - original_language (text) — language of original quote
  - translation_status (text) — 'original', 'translated', or 'mixed'
  - is_featured (boolean, default false) — for daily quote rotation
  - display_order (int, default 0) — ordering
  - created_at (timestamptz)

2. Security
- Enable RLS on `quotes`.
- Grant SELECT to anon + authenticated (public content).
- No writes from frontend — admin-only via service role.

3. Notes
- Quotes are curated editorial content, not user-generated.
- All quotes must preserve exact wording and attribution.
*/
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  author text NOT NULL,
  source text,
  source_url text,
  category text NOT NULL DEFAULT 'general',
  original_language text DEFAULT 'en',
  translation_status text DEFAULT 'original',
  is_featured boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON quotes TO anon, authenticated;

DROP POLICY IF EXISTS "anon_read_quotes" ON quotes;
CREATE POLICY "anon_read_quotes"
ON quotes FOR SELECT
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_quotes_category ON quotes(category);
CREATE INDEX IF NOT EXISTS idx_quotes_featured ON quotes(is_featured) WHERE is_featured = true;
