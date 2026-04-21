require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkFoodRatings() {
  console.log('--- Checking Food Ratings ---\n');

  const { data, error } = await supabase
    .from('food_ratings')
    .select('*')
    .limit(10);
  
  if (error) {
    console.log('Error:', error.message);
  } else {
    console.log(`Total ratings: ${data.length}\n`);
    data.forEach(rating => {
      console.log(`ID: ${rating.rating_id}, Tenant ID: ${rating.tenant_id}, Rating: ${rating.rating}, Comment: ${rating.comment}`);
    });
  }

  // Check if table exists and get column names
  console.log('\n--- Checking Table Schema ---\n');
  const { data: tableData } = await supabase
    .from('food_ratings')
    .select('*')
    .limit(1);
  
  if (tableData && tableData.length > 0) {
    console.log('Columns:', Object.keys(tableData[0]).join(', '));
  } else if (data.length === 0) {
    console.log('Table is empty');
  }
}

checkFoodRatings();
