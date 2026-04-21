require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkTable() {
  console.log('--- Checking food_ratings Table ---\n');
  
  // Try to insert a test record
  const testRecord = {
    tenant_id: 1,
    rating: 5,
    comment: 'Test rating'
  };
  
  const { data, error } = await supabase
    .from('food_ratings')
    .insert(testRecord)
    .select();
  
  if (error) {
    console.log('Error inserting test record:', error.message);
    console.log('\nTable might not exist or has wrong structure.');
    
    // Check if the table exists by trying to select
    const { error: selectError } = await supabase
      .from('food_ratings')
      .select('*')
      .limit(1);
    
    if (selectError) {
      console.log('Select error:', selectError.message);
      console.log('\nTable does not exist. You need to create it.');
    }
  } else {
    console.log('✓ Test record inserted successfully');
    console.log('Data:', data);
    
    // Delete the test record
    await supabase.from('food_ratings').delete().eq('rating_id', data[0].rating_id);
  }
}

checkTable();
