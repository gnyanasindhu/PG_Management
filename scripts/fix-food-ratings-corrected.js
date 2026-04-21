require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function fixTable() {
  console.log('--- Fixed SQL for food_ratings Table ---\n');
  console.log('Run this SQL in your Supabase SQL Editor:\n');
  console.log(`DROP TABLE IF EXISTS food_ratings CASCADE;

CREATE TABLE food_ratings (
  rating_id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
  pg_id INTEGER REFERENCES pgs(pg_id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_food_ratings_tenant ON food_ratings(tenant_id);
CREATE INDEX idx_food_ratings_pg ON food_ratings(pg_id);

ALTER TABLE food_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View food ratings" ON food_ratings FOR SELECT USING (true);
CREATE POLICY "Manage food ratings" ON food_ratings FOR ALL USING (true);`);
}

fixTable();
