require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

async function fixFoodRatingsTable() {
  try {
    await client.connect();
    console.log('--- Fixing food_ratings Table ---\n');

    // Drop existing table
    await client.query('DROP TABLE IF EXISTS food_ratings CASCADE');
    console.log('✓ Dropped existing food_ratings table');

    // Recreate with correct structure
    const createTableSQL = `
      CREATE TABLE food_ratings (
        rating_id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
        pg_id INTEGER REFERENCES pgs(pg_id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    await client.query(createTableSQL);
    console.log('✓ Created food_ratings table with correct structure');

    // Create indexes
    await client.query('CREATE INDEX idx_food_ratings_tenant ON food_ratings(tenant_id)');
    await client.query('CREATE INDEX idx_food_ratings_pg ON food_ratings(pg_id)');
    console.log('✓ Created indexes');

    // Enable RLS
    await client.query('ALTER TABLE food_ratings ENABLE ROW LEVEL SECURITY');
    await client.query('CREATE POLICY "View food ratings" ON food_ratings FOR SELECT USING (true)');
    await client.query('CREATE POLICY "Manage food ratings" ON food_ratings FOR ALL USING (true)');
    console.log('✓ Enabled RLS policies');

    console.log('\n✓ food_ratings table fixed successfully');
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
  }
}

fixFoodRatingsTable();
