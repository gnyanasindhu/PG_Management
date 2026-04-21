require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkTenantPaymentStatus() {
  console.log('--- Checking Tenant Payment Status ---\n');

  // Get all tenants
  const { data: tenants } = await supabase.from('tenants').select('*');
  
  if (!tenants || tenants.length === 0) {
    console.log('No tenants found');
    return;
  }

  console.log(`Found ${tenants.length} tenants\n`);

  for (const tenant of tenants) {
    console.log(`Tenant ID: ${tenant.tenant_id}, Payment Status: ${tenant.payment_status || 'Not set'}`);
    
    // Get all payments for this tenant
    const { data: payments } = await supabase
      .from('payments')
      .select('*')
      .eq('tenant_id', tenant.tenant_id);
    
    if (payments && payments.length > 0) {
      console.log(`  Payments: ${payments.length}`);
      payments.forEach(p => {
        console.log(`    - ${p.type}: Rs.${p.amount}, Status: ${p.status}, Date: ${p.payment_date}`);
      });
    }
    console.log('');
  }
}

checkTenantPaymentStatus();
