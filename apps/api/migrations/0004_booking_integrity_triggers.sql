-- Migration 0004: Database-enforced atomic booking, cancellation, and deletion integrity triggers

CREATE TRIGGER IF NOT EXISTS trg_bookings_before_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN NEW.status != 'CONFIRMED' THEN
      RAISE(ABORT, 'ERR_INVALID_INITIAL_STATUS')
    WHEN NOT EXISTS (SELECT 1 FROM events WHERE id = NEW.event_id) THEN
      RAISE(ABORT, 'ERR_EVENT_NOT_FOUND')
    WHEN (SELECT deleted_at FROM events WHERE id = NEW.event_id) IS NOT NULL THEN
      RAISE(ABORT, 'ERR_EVENT_DELETED')
    WHEN julianday((SELECT starts_at FROM events WHERE id = NEW.event_id)) <= julianday(NEW.booked_at) THEN
      RAISE(ABORT, 'ERR_EVENT_STARTED')
    WHEN (SELECT available_seats FROM events WHERE id = NEW.event_id) <= 0 THEN
      RAISE(ABORT, 'ERR_SOLD_OUT')
    WHEN (SELECT available_seats FROM events WHERE id = NEW.event_id) < NEW.tickets THEN
      RAISE(ABORT, 'ERR_INSUFFICIENT_SEATS')
    WHEN (SELECT ticket_price_minor FROM events WHERE id = NEW.event_id) != NEW.unit_price_minor THEN
      RAISE(ABORT, 'ERR_PRICE_MISMATCH')
  END;
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_after_insert
AFTER INSERT ON bookings
FOR EACH ROW
WHEN NEW.status = 'CONFIRMED'
BEGIN
  UPDATE events
  SET available_seats = available_seats - NEW.tickets,
      updated_at = NEW.booked_at
  WHERE id = NEW.event_id;
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_before_update
BEFORE UPDATE ON bookings
FOR EACH ROW
BEGIN
  SELECT CASE
    WHEN NEW.id != OLD.id
      OR NEW.booking_reference != OLD.booking_reference
      OR NEW.user_id != OLD.user_id
      OR NEW.event_id != OLD.event_id
      OR NEW.tickets != OLD.tickets
      OR NEW.unit_price_minor != OLD.unit_price_minor
      OR NEW.total_price_minor != OLD.total_price_minor
      OR NEW.booked_at != OLD.booked_at THEN
      RAISE(ABORT, 'ERR_IMMUTABLE_BOOKING_FIELD')
    WHEN OLD.status = 'CANCELLED' THEN
      RAISE(ABORT, 'ERR_ALREADY_CANCELLED')
    WHEN OLD.status = 'CONFIRMED' AND NEW.status = 'CANCELLED'
      AND julianday((SELECT starts_at FROM events WHERE id = NEW.event_id)) <= julianday(NEW.cancelled_at) THEN
      RAISE(ABORT, 'ERR_EVENT_STARTED')
  END;
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_after_cancel
AFTER UPDATE OF status ON bookings
FOR EACH ROW
WHEN OLD.status = 'CONFIRMED' AND NEW.status = 'CANCELLED'
BEGIN
  UPDATE events
  SET available_seats = available_seats + OLD.tickets,
      updated_at = NEW.cancelled_at
  WHERE id = OLD.event_id;
END;

CREATE TRIGGER IF NOT EXISTS trg_events_before_soft_delete
BEFORE UPDATE OF deleted_at ON events
FOR EACH ROW
WHEN OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL
BEGIN
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM bookings
      WHERE event_id = NEW.id AND status = 'CONFIRMED'
    ) THEN
      RAISE(ABORT, 'ERR_EVENT_HAS_CONFIRMED_BOOKINGS')
  END;
END;

CREATE TRIGGER IF NOT EXISTS trg_events_before_past_reschedule
BEFORE UPDATE OF starts_at ON events
FOR EACH ROW
WHEN NEW.starts_at != OLD.starts_at
BEGIN
  SELECT CASE
    WHEN julianday(NEW.starts_at) <= julianday(NEW.updated_at)
      AND EXISTS (
        SELECT 1 FROM bookings
        WHERE event_id = NEW.id AND status = 'CONFIRMED'
      ) THEN
      RAISE(ABORT, 'ERR_EVENT_PAST_RESCHEDULE')
  END;
END;
