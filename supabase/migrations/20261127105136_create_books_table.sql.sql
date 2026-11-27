/*
# Create books table for reading library

1. New Tables
- `books` — stores curated book listings
  - id (uuid, primary key)
  - title (text, not null)
  - author (text, not null)
  - cover_url (text) — book cover image URL
  - description (text)
  - category (text, not null) — e.g. Personal development, Technology
  - audience (text) — target audience
  - difficulty (text) — 'beginner', 'intermediate', 'advanced'
  - publisher (text)
  - edition (text)
  - source_url (text) — official purchase or library link
  - license_status (text) — 'public_domain', 'open_access', 'commercial', 'restricted'
  - learning_outcomes (text) — brief outcomes summary
  - is_featured (boolean, default false)
  - display_order (int, default 0)
  - created_at (timestamptz)

2. Security
- Enable RLS on `books`.
- Grant SELECT to anon + authenticated (public content).
- No writes from frontend — admin-only via service role.

3. Notes
- Books link to official purchase/library pages only.
- No in-site reader for restricted/commercial works.
*/
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  cover_url text,
  description text,
  category text NOT NULL DEFAULT 'General',
  audience text,
  difficulty text DEFAULT 'intermediate',
  publisher text,
  edition text,
  source_url text,
  license_status text NOT NULL DEFAULT 'commercial',
  learning_outcomes text,
  is_featured boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON books TO anon, authenticated;

DROP POLICY IF EXISTS "anon_read_books" ON books;
CREATE POLICY "anon_read_books"
ON books FOR SELECT
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
