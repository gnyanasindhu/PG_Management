require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function fixPaymentsTable() {
  console.log('--- Fixing payments table room_type constraint ---\n');
  console.log('Please run this SQL in your Supabase SQL Editor:\n');
  console.log(`
ALTER TABLE payments DROP CONSTRAINT payments_room_type_check;
ALTER TABLE payments ADD CONSTRAINT payments_room_type_check 
  CHECK (room_type IN ('Single', 'Shared', '2 Sharing', '3 Sharing', '4 Sharing', '5 Sharing'));
  `);
}

fixPaymentsTable();
