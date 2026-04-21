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

async function fixConstraint() {
  try {
    await client.connect();
    console.log('Connected to database\n');

    // Drop existing constraint
    await client.query('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_room_type_check');
    console.log('✓ Dropped existing constraint');

    // Add new constraint with all room types
    await client.query(`
      ALTER TABLE payments 
      ADD CONSTRAINT payments_room_type_check 
      CHECK (room_type IN ('Single', 'Shared', '2 Sharing', '3 Sharing', '4 Sharing', '5 Sharing'))
    `);
    console.log('✓ Added new constraint with all room types');

    console.log('\n✓ Constraint fixed successfully');
    
    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
  }
}

fixConstraint();
