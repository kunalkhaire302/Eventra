-- Migration 0005: Rate-limit table and query-purpose indexes
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL CHECK(count >= 0),
  reset_at_ms INTEGER NOT NULL CHECK(reset_at_ms >= 0)
);

CREATE INDEX IF NOT EXISTS idx_events_starts_at
  ON events(starts_at)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_events_category_starts_at
  ON events(category, starts_at)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_bookings_user_booked_at
  ON bookings(user_id, booked_at DESC);

CREATE INDEX IF NOT EXISTS idx_bookings_event_status
  ON bookings(event_id, status);
