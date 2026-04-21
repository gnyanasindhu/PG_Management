require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkStructure() {
  console.log('--- Checking Current food_ratings Structure ---\n');
  
  // Try to get all records to see the structure
  const { data, error } = await supabase
    .from('food_ratings')
    .select('*');
  
  if (error) {
    console.log('Error:', error.message);
    
    // Try to insert with different column combinations to discover structure
    console.log('\nTrying to discover table structure...\n');
    
    const testCases = [
      { menu_id: 1, tenant_id: 1, rating: 5 },
      { tenant_id: 1, pg_id: 1, rating: 5 },
      { tenant_id: 1, rating: 5 },
      { menu_id: 1, tenant_id: 1, rating: 5, comment: 'test' },
    ];
    
    for (const testCase of testCases) {
      const { error: insertError } = await supabase
        .from('food_ratings')
        .insert(testCase);
      
      if (!insertError) {
        console.log('✓ Success with columns:', Object.keys(testCase).join(', '));
        // Clean up
        await supabase.from('food_ratings').delete().eq('tenant_id', 1);
        return;
      } else {
        console.log('✗ Failed with columns:', Object.keys(testCase).join(', '));
        console.log('  Error:', insertError.message);
      }
    }
  } else {
    console.log('Found', data.length, 'records');
    if (data.length > 0) {
      console.log('Columns:', Object.keys(data[0]).join(', '));
      console.log('Sample:', data[0]);
    }
  }
}

checkStructure();
