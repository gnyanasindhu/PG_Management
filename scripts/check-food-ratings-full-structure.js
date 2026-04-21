require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkStructure() {
  console.log('--- Checking food_ratings Full Structure ---\n');
  
  // Try with menu_id
  const testRecord = {
    menu_id: 1,
    tenant_id: 1,
    rating: 5
  };
  
  const { data, error } = await supabase
    .from('food_ratings')
    .insert(testRecord)
    .select();
  
  if (error) {
    console.log('Error:', error.message);
  } else {
    console.log('✓ Success! Columns:', Object.keys(data[0]).join(', '));
    console.log('Data:', data[0]);
    
    // Clean up
    await supabase.from('food_ratings').delete().eq('rating_id', data[0].rating_id);
  }
}

checkStructure();
