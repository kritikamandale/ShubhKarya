BEGIN;
CREATE TABLE password_resets (
 user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 digest text UNIQUE NOT NULL,
 expires_at timestamptz NOT NULL
);
ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;
COMMIT;