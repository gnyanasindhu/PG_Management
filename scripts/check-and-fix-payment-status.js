require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkAndFixPaymentStatus() {
  console.log('--- Checking and Fixing Payment Status ---\n');

  // Get all tenants
  const { data: tenants } = await supabase.from('tenants').select('*');
  
  if (!tenants || tenants.length === 0) {
    console.log('No tenants found');
    return;
  }

  console.log(`Found ${tenants.length} tenants\n`);

  for (const tenant of tenants) {
    console.log(`Checking tenant ID: ${tenant.tenant_id}`);
    
    // Get all paid payments for this tenant
    const { data: payments } = await supabase
      .from('payments')
      .select('*')
      .eq('tenant_id', tenant.tenant_id)
      .eq('status', 'Paid');
    
    if (!payments || payments.length === 0) {
      console.log('  No paid payments found\n');
      continue;
    }

    const hasPaidRoom = payments.some(p => p.type === 'Room');
    const hasPaidFood = payments.some(p => p.type === 'Food');
    
    console.log(`  Payments: ${payments.length} (Room: ${hasPaidRoom}, Food: ${hasPaidFood})`);
    console.log(`  Current status: ${tenant.payment_status || 'Not set'}`);
    
    let newStatus = tenant.payment_status;
    if (hasPaidRoom && hasPaidFood) {
      newStatus = 'Paid';
    } else if (hasPaidRoom || hasPaidFood) {
      newStatus = 'Pending';
    }
    
    if (newStatus !== tenant.payment_status) {
      const { error } = await supabase
        .from('tenants')
        .update({ payment_status: newStatus })
        .eq('tenant_id', tenant.tenant_id);
      
      if (error) {
        console.log(`  ✗ Error updating: ${error.message}\n`);
      } else {
        console.log(`  ✓ Updated status to: ${newStatus}\n`);
      }
    } else {
      console.log(`  Status already correct\n`);
    }
  }

  console.log('✓ Payment status check complete');
}

checkAndFixPaymentStatus();
