-- ============================================================
-- FindIt @ BAC — Supabase Database Schema
-- ============================================================
-- HOW TO USE:
-- 1. Go to https://supabase.com → your project
-- 2. Click "SQL Editor" in the left sidebar
-- 3. Paste this entire file and click "Run"
-- That's it. All your tables, rules and storage will be set up.
-- ============================================================


-- ── 1. PROFILES ──────────────────────────────────────────
-- One profile per user. Auto-created on first login.
CREATE TABLE IF NOT EXISTS profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name    TEXT NOT NULL DEFAULT 'BAC Student',
  email        TEXT NOT NULL,
  institution  TEXT NOT NULL DEFAULT 'BAC',
  avatar_url   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── 2. ITEMS ─────────────────────────────────────────────
-- Every found item posted on the platform
CREATE TABLE IF NOT EXISTS items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  name             TEXT NOT NULL,
  category         TEXT NOT NULL CHECK (category IN (
                     'Electronics','Clothing','Documents',
                     'Accessories','Keys','Bag / Backpack','Other'
                   )),
  location         TEXT NOT NULL CHECK (location IN (
                     'Library','Cafeteria','Main Building - Block A',
                     'Main Building - Block B','Parking Lot','Sports Grounds',
                     'Computer Lab','Lecture Hall 1','Lecture Hall 2',
                     'Common Room','Other'
                   )),
  description      TEXT,
  photo_url        TEXT,
  status           TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','claimed','returned')),
  verify_question  TEXT NOT NULL DEFAULT 'Describe the item in detail.',
  poster_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE
);

-- ── 3. CLAIMS ────────────────────────────────────────────
-- When a student says "this is mine"
CREATE TABLE IF NOT EXISTS claims (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  item_id      UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  claimant_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  answer       TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  UNIQUE(item_id, claimant_id)  -- one claim per person per item
);

-- ── 4. MESSAGES ──────────────────────────────────────────
-- In-app chat between finder and owner
CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  item_id     UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  sender_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content     TEXT NOT NULL
);

-- ── 5. INDEXES ───────────────────────────────────────────
-- Makes queries faster
CREATE INDEX IF NOT EXISTS items_poster_id_idx    ON items(poster_id);
CREATE INDEX IF NOT EXISTS items_status_idx       ON items(status);
CREATE INDEX IF NOT EXISTS items_created_at_idx   ON items(created_at DESC);
CREATE INDEX IF NOT EXISTS claims_item_id_idx     ON claims(item_id);
CREATE INDEX IF NOT EXISTS claims_claimant_id_idx ON claims(claimant_id);
CREATE INDEX IF NOT EXISTS messages_item_id_idx   ON messages(item_id);
CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages(created_at ASC);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Controls who can read/write each table.
-- This is what keeps student data private and safe.
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE claims    ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages  ENABLE ROW LEVEL SECURITY;

-- PROFILES: anyone logged in can read profiles, only you can edit yours
CREATE POLICY "Profiles are viewable by authenticated users"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- ITEMS: anyone logged in can read, only poster can edit/delete
CREATE POLICY "Items are viewable by authenticated users"
  ON items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can post items"
  ON items FOR INSERT TO authenticated WITH CHECK (auth.uid() = poster_id);

CREATE POLICY "Posters can update their own items"
  ON items FOR UPDATE TO authenticated USING (auth.uid() = poster_id);

CREATE POLICY "Posters can delete their own items"
  ON items FOR DELETE TO authenticated USING (auth.uid() = poster_id);

-- CLAIMS: claimants see their own claims, poster sees claims on their items
CREATE POLICY "Users can view claims on their items or their own claims"
  ON claims FOR SELECT TO authenticated
  USING (
    auth.uid() = claimant_id OR
    auth.uid() = (SELECT poster_id FROM items WHERE id = item_id)
  );

CREATE POLICY "Authenticated users can submit claims"
  ON claims FOR INSERT TO authenticated WITH CHECK (auth.uid() = claimant_id);

-- Poster can approve/reject claims on their items
CREATE POLICY "Posters can update claim status"
  ON claims FOR UPDATE TO authenticated
  USING (auth.uid() = (SELECT poster_id FROM items WHERE id = item_id));

-- MESSAGES: only participants in the item's claim can message
CREATE POLICY "Participants can read messages"
  ON messages FOR SELECT TO authenticated
  USING (
    auth.uid() = sender_id OR
    auth.uid() = (SELECT poster_id FROM items WHERE id = item_id) OR
    auth.uid() IN (
      SELECT claimant_id FROM claims
      WHERE item_id = messages.item_id AND status = 'approved'
    )
  );

CREATE POLICY "Participants can send messages"
  ON messages FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND (
      auth.uid() = (SELECT poster_id FROM items WHERE id = item_id) OR
      auth.uid() IN (
        SELECT claimant_id FROM claims
        WHERE item_id = messages.item_id AND status = 'approved'
      )
    )
  );


-- ============================================================
-- REAL-TIME
-- Enables live chat updates without refreshing the page
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE claims;


-- ============================================================
-- STORAGE BUCKET
-- Where item photos are stored
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('item-photos', 'item-photos', true)
ON CONFLICT DO NOTHING;

-- Anyone logged in can upload photos
CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'item-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Photos are publicly readable (needed to display them)
CREATE POLICY "Photos are publicly viewable"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'item-photos');

-- Only uploader can delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'item-photos' AND auth.uid()::text = (storage.foldername(name))[1]);


-- ============================================================
-- AUTO-UPDATE TIMESTAMP TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- DONE ✅
-- Your FindIt @ BAC database is ready.
-- ============================================================
