-- ═══════════════════════════════════════════════════════════════════
--  SHAKTI SHIELD AI — Supabase Database Setup
--  Run this in your Supabase SQL Editor (https://supabase.com)
--  Project → SQL Editor → New Query → Paste this → Run
-- ═══════════════════════════════════════════════════════════════════

-- Create the alerts table to store all SOS events
CREATE TABLE IF NOT EXISTS alerts (
  id              BIGSERIAL PRIMARY KEY,
  keyword_detected TEXT NOT NULL,
  latitude        DOUBLE PRECISION,
  longitude       DOUBLE PRECISION,
  maps_link       TEXT,
  address         TEXT,
  contact_notified TEXT,
  sms_sent        BOOLEAN DEFAULT false,
  device_info     TEXT,
  timestamp       TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast queries by timestamp (newest first)
CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts (timestamp DESC);

-- Enable Row Level Security (RLS) — required by Supabase
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Allow anyone to INSERT (the app can save alerts)
CREATE POLICY "Allow insert" ON alerts
  FOR INSERT WITH CHECK (true);

-- Allow anyone to SELECT (the app can read history)
CREATE POLICY "Allow select" ON alerts
  FOR SELECT USING (true);

-- Allow anyone to DELETE (so users can clear history)
CREATE POLICY "Allow delete" ON alerts
  FOR DELETE USING (true);

-- ── DONE! ────────────────────────────────────────────────────────
-- Your database is ready. Go back to the app and fill in your
-- Supabase URL and Anon Key in the .env file.
