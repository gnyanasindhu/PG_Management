require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false }
});

async function createTable() {
  try {
    await client.connect();
    console.log('Connected to database\n');

    // Drop existing table
    await client.query('DROP TABLE IF EXISTS food_ratings CASCADE');
    console.log('✓ Dropped existing food_ratings table');

    // Create table
    const createSQL = `
      CREATE TABLE food_ratings (
        rating_id SERIAL PRIMARY KEY,
        tenant_id INTEGER NOT NULL,
        pg_id INTEGER,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    await client.query(createSQL);
    console.log('✓ Created food_ratings table');

    console.log('\n✓ Table created successfully');
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
  }
}

createTable();
