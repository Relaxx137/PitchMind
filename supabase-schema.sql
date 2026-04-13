-- ════════════════════════════════════════════════
-- PitchMind Supabase Schema
-- Run this in your Supabase SQL editor
-- ════════════════════════════════════════════════

-- Users table (synced from Clerk on first API call)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                          -- Clerk user ID
  email TEXT,
  tier TEXT DEFAULT 'FREE' CHECK (tier IN ('FREE', 'PRO', 'AGENCY')),
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Usage tracking (per-month)
CREATE TABLE IF NOT EXISTS usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  month TEXT NOT NULL,                           -- '2026-04'
  count INT DEFAULT 0 CHECK (count >= 0),
  UNIQUE(user_id, month)
);

-- Brief history
CREATE TABLE IF NOT EXISTS briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  form_data JSONB NOT NULL DEFAULT '{}',
  result JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_usage_user_month ON usage(user_id, month);
CREATE INDEX IF NOT EXISTS idx_briefs_user_created ON briefs(user_id, created_at DESC);

-- Enable Row Level Security (optional, for anon key access)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE briefs ENABLE ROW LEVEL SECURITY;

-- RLS policies: service role key bypasses these automatically
-- Drop before recreating so this script is safe to re-run
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Usage visible to own user" ON usage;
DROP POLICY IF EXISTS "Briefs visible to own user" ON briefs;

CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "Usage visible to own user" ON usage
  FOR SELECT USING (user_id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "Briefs visible to own user" ON briefs
  FOR SELECT USING (user_id = current_setting('request.jwt.claim.sub', true));

-- ════════════════════════════════════════════════
-- Atomic usage increment function (eliminates race condition)
-- ════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION increment_usage(p_user_id TEXT, p_month TEXT)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE usage SET count = count + 1
  WHERE user_id = p_user_id AND month = p_month;
END;
$$;

-- ════════════════════════════════════════════════
-- Autonomous feature tables (run after initial schema)
-- ════════════════════════════════════════════════

-- Add heat scoring + refresh tracking to briefs
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS heat_score INT DEFAULT 0;
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS heat_signals JSONB DEFAULT '[]';
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS last_refreshed TIMESTAMPTZ;
ALTER TABLE briefs ADD COLUMN IF NOT EXISTS title TEXT;

-- Email sequences (auto-send feature)
CREATE TABLE IF NOT EXISTS email_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  brief_id UUID REFERENCES briefs(id) ON DELETE CASCADE,
  prospect_email TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  emails JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_sequences_status ON email_sequences(status);

-- Chat history per brief
CREATE TABLE IF NOT EXISTS brief_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  brief_id UUID REFERENCES briefs(id) ON DELETE CASCADE,
  messages JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, brief_id)
);
