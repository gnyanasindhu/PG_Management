require('dotenv').config({ path: '.env.local' });
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

async function checkColumns() {
  try {
    await client.connect();
    console.log('--- Checking food_menu Columns ---\n');

    const query = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'food_menu' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `;
    
    const result = await client.query(query);
    
    if (result.rows.length > 0) {
      console.log('Columns:');
      result.rows.forEach(row => {
        console.log(`  - ${row.column_name} (${row.data_type})`);
      });
    } else {
      console.log('No columns found for food_menu table');
    }

    await client.end();
  } catch (error) {
    console.error('Error:', error.message);
    await client.end();
  }
}

checkColumns();
