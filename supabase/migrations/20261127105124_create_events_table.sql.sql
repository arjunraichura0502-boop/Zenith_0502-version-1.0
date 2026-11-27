/*
# Create events table for daily updates and events discovery

1. New Tables
- `events` — stores curated event and update listings
  - id (uuid, primary key)
  - title (text, not null)
  - summary (text, not null)
  - category (text, not null) — e.g. Technology, AI, Science
  - event_date (date) — publication or event date
  - source (text) — source name
  - source_url (text) — link to original source
  - image_url (text) — relevant image URL
  - verification_status (text, default 'unverified') — 'verified', 'unverified'
  - is_featured (boolean, default false)
  - display_order (int, default 0)
  - created_at (timestamptz)

2. Security
- Enable RLS on `events`.
- Grant SELECT to anon + authenticated (public content).
- No writes from frontend — admin-only via service role.
*/
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  summary text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  event_date date,
  source text,
  source_url text,
  image_url text,
  verification_status text NOT NULL DEFAULT 'unverified',
  is_featured boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON events TO anon, authenticated;

DROP POLICY IF EXISTS "anon_read_events" ON events;
CREATE POLICY "anon_read_events"
ON events FOR SELECT
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date DESC);
