CREATE TABLE IF NOT EXISTS tour_blocks (
  date TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Nights when The Yellow Aurora House is taken. A night is named by its date: a stay
-- from 20 to 23 January holds the nights 2027-01-20, 2027-01-21 and 2027-01-22.
-- source 'manual' = blocked with `npm run casa`, source 'booking' = copied from the Booking.com calendar.
CREATE TABLE IF NOT EXISTS house_blocks (
  night TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('manual', 'booking')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (night, source)
);

CREATE TABLE IF NOT EXISTS house_sync (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  synced_at TEXT NOT NULL,
  nights INTEGER NOT NULL
);
