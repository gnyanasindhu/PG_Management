require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Varied menu for each day
const variedMenu = [
  {
    day: 'Monday',
    breakfast: 'Poha & Chai',
    lunch: 'Dal, Roti, Rice',
    dinner: 'Paneer, Chapati'
  },
  {
    day: 'Tuesday',
    breakfast: 'Idli, Sambar, Chutney',
    lunch: 'Rajma Chawal, Salad',
    dinner: 'Chicken Curry, Roti'
  },
  {
    day: 'Wednesday',
    breakfast: 'Upma, Tea',
    lunch: 'Chole Bhature, Pickle',
    dinner: 'Biryani, Raita'
  },
  {
    day: 'Thursday',
    breakfast: 'Aloo Paratha, Curd',
    lunch: 'Dal Makhani, Naan, Rice',
    dinner: 'Mixed Veg, Roti'
  },
  {
    day: 'Friday',
    breakfast: 'Bread Butter, Eggs',
    lunch: 'Kadhi Pakora, Rice',
    dinner: 'Fish Fry, Dal, Roti'
  },
  {
    day: 'Saturday',
    breakfast: 'Dosa, Sambar',
    lunch: 'Vegetable Pulao, Raita',
    dinner: 'Paneer Butter Masala, Naan'
  },
  {
    day: 'Sunday',
    breakfast: 'Chole Bhature',
    lunch: 'Special Thali',
    dinner: 'Pizza, Pasta, Garlic Bread'
  }
];

async function updateFoodMenu() {
  console.log('--- Updating Food Menu with Variety ---\n');

  // Get all PGs
  const { data: pgs, error: pgError } = await supabase.from('pgs').select('pg_id');
  
  if (pgError) {
    console.log('Error fetching PGs:', pgError.message);
    return;
  }

  console.log(`Found ${pgs.length} PGs\n`);

  for (const pg of pgs) {
    console.log(`Updating menu for PG ID: ${pg.pg_id}`);
    
    // Delete existing menu for this PG
    await supabase.from('food_menu').delete().eq('pg_id', pg.pg_id);
    
    // Insert varied menu for each day
    for (const menu of variedMenu) {
      const { error } = await supabase.from('food_menu').insert({
        pg_id: pg.pg_id,
        day: menu.day,
        breakfast: menu.breakfast,
        lunch: menu.lunch,
        dinner: menu.dinner
      });

      if (error) {
        console.log(`  Error inserting ${menu.day}:`, error.message);
      }
    }
    
    console.log(`  ✓ Updated menu for PG ${pg.pg_id}\n`);
  }

  console.log('✓ Food menu updated with variety for all PGs');
}

updateFoodMenu();
