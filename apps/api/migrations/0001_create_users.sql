-- Migration 0001: Users table with normalized email & role constraints
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(trim(name)) >= 2),
  email TEXT NOT NULL UNIQUE CHECK(email = lower(trim(email)) AND length(email) >= 3),
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'USER' CHECK(role IN ('USER', 'ADMIN')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
