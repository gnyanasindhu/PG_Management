require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const variedMenu = [
  {
    day: 'Monday',
    meals: [
      { type: 'Breakfast', items: 'Poha & Chai' },
      { type: 'Lunch', items: 'Dal, Roti, Rice' },
      { type: 'Dinner', items: 'Paneer, Chapati' }
    ]
  },
  {
    day: 'Tuesday',
    meals: [
      { type: 'Breakfast', items: 'Idli, Sambar, Chutney' },
      { type: 'Lunch', items: 'Rajma Chawal, Salad' },
      { type: 'Dinner', items: 'Chicken Curry, Roti' }
    ]
  },
  {
    day: 'Wednesday',
    meals: [
      { type: 'Breakfast', items: 'Upma, Tea' },
      { type: 'Lunch', items: 'Chole Bhature, Pickle' },
      { type: 'Dinner', items: 'Biryani, Raita' }
    ]
  },
  {
    day: 'Thursday',
    meals: [
      { type: 'Breakfast', items: 'Aloo Paratha, Curd' },
      { type: 'Lunch', items: 'Dal Makhani, Naan, Rice' },
      { type: 'Dinner', items: 'Mixed Veg, Roti' }
    ]
  },
  {
    day: 'Friday',
    meals: [
      { type: 'Breakfast', items: 'Bread Butter, Eggs' },
      { type: 'Lunch', items: 'Kadhi Pakora, Rice' },
      { type: 'Dinner', items: 'Fish Fry, Dal, Roti' }
    ]
  },
  {
    day: 'Saturday',
    meals: [
      { type: 'Breakfast', items: 'Dosa, Sambar' },
      { type: 'Lunch', items: 'Vegetable Pulao, Raita' },
      { type: 'Dinner', items: 'Paneer Butter Masala, Naan' }
    ]
  },
  {
    day: 'Sunday',
    meals: [
      { type: 'Breakfast', items: 'Chole Bhature' },
      { type: 'Lunch', items: 'Special Thali' },
      { type: 'Dinner', items: 'Pizza, Pasta, Garlic Bread' }
    ]
  }
];

async function updateFoodMenu() {
  console.log('--- Updating Food Menu with Variety ---\n');

  const { data: pgs } = await supabase.from('pgs').select('pg_id');
  
  if (!pgs || pgs.length === 0) {
    console.log('No PGs found');
    return;
  }

  console.log(`Found ${pgs.length} PGs\n`);

  for (const pg of pgs) {
    console.log(`Updating menu for PG ID: ${pg.pg_id}`);
    
    // Delete existing menu for this PG
    await supabase.from('food_menu').delete().eq('pg_id', pg.pg_id);
    
    // Insert varied menu for each day
    for (const dayMenu of variedMenu) {
      for (const meal of dayMenu.meals) {
        const { error } = await supabase.from('food_menu').insert({
          pg_id: pg.pg_id,
          day_of_week: dayMenu.day,
          meal_type: meal.type,
          items: meal.items
        });

        if (error) {
          console.log(`  Error inserting ${dayMenu.day} ${meal.type}:`, error.message);
        }
      }
    }
    
    console.log(`  ✓ Updated menu for PG ${pg.pg_id}\n`);
  }

  console.log('✓ Food menu updated with variety for all PGs');
}

updateFoodMenu();
