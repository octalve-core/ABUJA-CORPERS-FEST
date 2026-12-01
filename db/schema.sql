CREATE TABLE IF NOT EXISTS registrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reference text NOT NULL UNIQUE DEFAULT ('ACF-' || upper(replace(gen_random_uuid()::text,'-',''))), full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120), email text NOT NULL CHECK (char_length(email) <= 254), phone text NOT NULL CHECK (phone ~ '^\+234[0-9]{10}$'), zone text NOT NULL CHECK (zone IN ('Garki 1','Garki 2','Garki 3 / Apo','Wuse 1','Wuse 2','Wuse Zone 3','Wuse Zone 4','Kwali','Kuje','Abaji','Gwagwalada','Kubwa','Karshi','Bwari','Other / Not sure')), vibe text NOT NULL CHECK (vibe IN ('Dance Floor Energy','Good Food & Chill','Meet My Tribe','Games & Good Times')), consent_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS registrations_email_unique ON registrations(lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS registrations_phone_unique ON registrations(phone);
CREATE INDEX IF NOT EXISTS registrations_created_idx ON registrations(created_at DESC);
CREATE TABLE IF NOT EXISTS request_limits(key text PRIMARY KEY,window_start timestamptz NOT NULL,hits integer NOT NULL);

-- Additive migration for retry-safe registration and server-side sessions.
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS request_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS registrations_request_id_unique ON registrations(request_id) WHERE request_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS admin_sessions (token_hash text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, CHECK (char_length(token_hash)=64));
CREATE INDEX IF NOT EXISTS admin_sessions_expiry_idx ON admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS request_limits_window_idx ON request_limits(window_start);
CREATE TABLE IF NOT EXISTS admin_audit (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, action text NOT NULL CHECK(action IN ('login','logout','export')), record_count integer CHECK(record_count>=0), created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit(created_at DESC);
