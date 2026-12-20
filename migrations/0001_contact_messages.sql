CREATE TABLE shipsite_contact_messages (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX shipsite_contact_messages_created_at_idx ON shipsite_contact_messages (created_at DESC, id DESC);
