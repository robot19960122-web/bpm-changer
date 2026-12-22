-- Site-specific, additive. Apply separately to preview and production after review.
CREATE TABLE IF NOT EXISTS billing_customers (
 user_id TEXT PRIMARY KEY REFERENCES users(id), customer_id TEXT UNIQUE NOT NULL,
 intro_used INTEGER NOT NULL DEFAULT 0 CHECK(intro_used IN(0,1))
);
CREATE TABLE IF NOT EXISTS billing_checkouts (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), plan TEXT NOT NULL CHECK(plan IN('pro','pro_plus')),
 customer_id TEXT NOT NULL, session_id TEXT UNIQUE, subscription_id TEXT UNIQUE,
 intro INTEGER NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN('creating','open','complete','expired'))
);
CREATE UNIQUE INDEX IF NOT EXISTS billing_one_pending ON billing_checkouts(user_id) WHERE state IN('creating','open');
CREATE TABLE IF NOT EXISTS billing_periods (
 invoice_id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), subscription_id TEXT NOT NULL,
 plan TEXT NOT NULL CHECK(plan IN('pro','pro_plus')), starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL,
 paid_at INTEGER NOT NULL, amount_paid INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0,
 UNIQUE(subscription_id,starts_at,ends_at), CHECK(ends_at>starts_at)
);
CREATE TABLE IF NOT EXISTS billing_events (
 id TEXT PRIMARY KEY, type TEXT NOT NULL, resource_id TEXT NOT NULL, created_at INTEGER NOT NULL, processed_at INTEGER, last_attempt_at INTEGER
);
CREATE TABLE IF NOT EXISTS billing_reviews (
 event_id TEXT PRIMARY KEY, customer_id TEXT, type TEXT NOT NULL, created_at INTEGER NOT NULL,
 resolved_at INTEGER
);
CREATE TABLE IF NOT EXISTS processing_jobs (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), tool TEXT NOT NULL CHECK(tool IN('finder','changer')),
 bucket TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN('running','success','failed','expired')),
 created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, completed_at INTEGER,
 bytes INTEGER NOT NULL, seconds REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS processing_user_bucket ON processing_jobs(user_id,bucket,tool,status);
CREATE UNIQUE INDEX IF NOT EXISTS processing_one_running ON processing_jobs(user_id) WHERE status='running';
