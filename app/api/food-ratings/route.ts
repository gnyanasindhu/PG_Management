import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("food_ratings")
    .select("*")
    .order("rated_at", { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  // Ensure pg_id is included (default to 1 if not provided)
  const recordToInsert = {
    ...body,
    pg_id: body.pg_id || 1
  }
  
  const { data, error } = await supabase
    .from("food_ratings")
    .insert(recordToInsert)
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(data)
}
