/*
# Create contact_submissions table (single-tenant, no auth)

1. New Tables
- `contact_submissions`
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) — the sender's name
  - `email` (text, not null) — the sender's email address
  - `message` (text, not null) — the body of the message
  - `created_at` (timestamptz, defaults to now()) — when the submission was received

2. Security
- Enable RLS on `contact_submissions`.
- Grant CRUD to `anon` + `authenticated` so the anon-key frontend can insert
  and so future authenticated admin views can read.
- Allow anon + authenticated to INSERT (the public contact form writes here).
- Allow authenticated to SELECT/UPDATE/DELETE for future management of
  submissions. anon cannot read submissions back, which prevents the public
  from listing other people's messages.
*/

CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON contact_submissions TO anon, authenticated;

DROP POLICY IF EXISTS "anon_insert_contact_submissions" ON contact_submissions;
CREATE POLICY "anon_insert_contact_submissions"
ON contact_submissions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "auth_select_contact_submissions" ON contact_submissions;
CREATE POLICY "auth_select_contact_submissions"
ON contact_submissions FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "auth_update_contact_submissions" ON contact_submissions;
CREATE POLICY "auth_update_contact_submissions"
ON contact_submissions FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_contact_submissions" ON contact_submissions;
CREATE POLICY "auth_delete_contact_submissions"
ON contact_submissions FOR DELETE
TO authenticated
USING (true);
