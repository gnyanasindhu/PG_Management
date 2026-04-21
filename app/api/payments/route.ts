import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      tenants:tenant_id (
        tenant_id,
        room_number,
        users:user_id (name)
      )
    `)
    .order("payment_id", { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  console.log('Payment request body:', body)
  
  const { data, error } = await supabase
    .from("payments")
    .insert(body)
    .select()
    .single()
  
  if (error) {
    console.log('Payment insert error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  // Update tenant payment_status based on what has been paid
  const { data: tenantPayments } = await supabase
    .from("payments")
    .select("*")
    .eq("tenant_id", body.tenant_id)
    .eq("status", "Paid")
  
  if (tenantPayments) {
    const hasPaidRoom = tenantPayments.some((p: any) => p.type === "Room")
    const hasPaidFood = tenantPayments.some((p: any) => p.type === "Food")
    
    let newStatus: string
    if (hasPaidRoom && hasPaidFood) {
      newStatus = "Paid"
    } else if (hasPaidRoom || hasPaidFood) {
      newStatus = "Partial"
    } else {
      newStatus = "Unpaid"
    }
    
    await supabase
      .from("tenants")
      .update({ payment_status: newStatus })
      .eq("tenant_id", body.tenant_id)
  }
  
  return NextResponse.json(data)
}
