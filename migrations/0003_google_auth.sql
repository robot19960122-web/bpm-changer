CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY,
 google_sub TEXT NOT NULL UNIQUE,
 username TEXT NOT NULL,
 email TEXT NOT NULL,
 email_verified INTEGER NOT NULL CHECK(email_verified=1),
 avatar_url TEXT,
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 last_login_at INTEGER NOT NULL,
 login_count INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS user_login_events (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
 created_at INTEGER NOT NULL, method TEXT NOT NULL CHECK(method IN ('google_button','google_one_tap'))
);
CREATE INDEX IF NOT EXISTS user_login_events_user ON user_login_events(user_id,created_at);
CREATE TABLE IF NOT EXISTS auth_challenges (id TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS auth_sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
 created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_sessions_user ON auth_sessions(user_id);
