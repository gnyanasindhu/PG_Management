require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function discoverStructure() {
  console.log('--- Discovering food_ratings Table Structure ---\n');
  
  const testCases = [
    { menu_id: 1, tenant_id: 1, rating: 5 },
    { tenant_id: 1, pg_id: 1, rating: 5 },
    { tenant_id: 1, rating: 5 },
    { menu_id: 1, tenant_id: 1, rating: 5, comment: 'test' },
    { menu_id: 1, tenant_id: 1, rating: 5, review_text: 'test' },
  ];
  
  for (const testCase of testCases) {
    console.log('Trying:', Object.keys(testCase).join(', '));
    
    const { error } = await supabase
      .from('food_ratings')
      .insert(testCase);
    
    if (!error) {
      console.log('✓ SUCCESS with columns:', Object.keys(testCase).join(', '));
      
      // Get the inserted record to see all columns
      const { data } = await supabase
        .from('food_ratings')
        .select('*')
        .eq('tenant_id', 1)
        .limit(1);
      
      if (data && data.length > 0) {
        console.log('Actual columns:', Object.keys(data[0]).join(', '));
      }
      
      // Clean up
      await supabase.from('food_ratings').delete().eq('tenant_id', 1);
      return;
    } else {
      console.log('✗ Failed:', error.message);
    }
  }
}

discoverStructure();
