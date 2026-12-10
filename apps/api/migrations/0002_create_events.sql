-- Migration 0002: Events table with unique normalized event_code and capacity invariants
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  event_code TEXT NOT NULL UNIQUE CHECK(event_code = upper(trim(event_code)) AND length(event_code) >= 2),
  name TEXT NOT NULL CHECK(length(trim(name)) >= 3),
  description TEXT NOT NULL CHECK(length(trim(description)) >= 10),
  venue TEXT NOT NULL CHECK(length(trim(venue)) >= 2),
  category TEXT NOT NULL CHECK(category IN ('CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE', 'WORKSHOP', 'FESTIVAL', 'OTHER')),
  starts_at TEXT NOT NULL,
  ticket_price_minor INTEGER NOT NULL CHECK(ticket_price_minor >= 0),
  total_seats INTEGER NOT NULL CHECK(total_seats >= 1),
  available_seats INTEGER NOT NULL CHECK(available_seats >= 0 AND available_seats <= total_seats),
  image_url TEXT,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
