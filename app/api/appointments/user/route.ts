import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: patient } = await client.from("patients").select("id").eq("user_id", context.id).single();
  if (!patient) {
    return NextResponse.json({ data: [] });
  }

  const { data, error } = await client
    .from("appointments")
    .select("id,date,time,status,payment_status,notes,doctor_id")
    .eq("patient_id", patient.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}
