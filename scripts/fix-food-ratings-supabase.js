require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function fixTable() {
  console.log('--- Fixing food_ratings Table via Supabase ---\n');
  
  // Note: We can't drop/create tables via Supabase client directly
  // We need to use the SQL Editor in Supabase dashboard
  console.log('To fix the food_ratings table, please:');
  console.log('1. Go to your Supabase dashboard');
  console.log('2. Open SQL Editor');
  console.log('3. Run this SQL:');
  console.log(`
DROP TABLE IF EXISTS food_ratings CASCADE;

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
CREATE POLICY "Manage food ratings" ON food_ratings FOR ALL USING (true);
  `);
  
  // Alternatively, let's check what the current table structure is
  const { data, error } = await supabase
    .from('food_ratings')
    .select('*')
    .limit(1);
  
  if (error) {
    console.log('\nCurrent error:', error.message);
  } else if (data && data.length > 0) {
    console.log('\nCurrent table columns:', Object.keys(data[0]).join(', '));
  } else {
    console.log('\nTable is empty or doesn\'t exist');
  }
}

fixTable();
