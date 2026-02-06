-- ============================================
-- TALENTBASE — Copiez-collez dans Supabase → SQL Editor → Run
-- ============================================

CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  linkedin TEXT,
  sector TEXT,
  expertise TEXT[] DEFAULT '{}',
  xp_level TEXT,
  status TEXT DEFAULT 'Disponible',
  location TEXT,
  job_title TEXT,
  company TEXT,
  salary TEXT,
  notes TEXT,
  cv_link TEXT,
  rating INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON profiles FOR ALL USING (true) WITH CHECK (true);
