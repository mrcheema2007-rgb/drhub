import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { paymentVerifySchema } from "@/lib/validators";
import { getCurrentUserContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = paymentVerifySchema.safeParse({
    paymentId: formData.get("paymentId"),
    verified: formData.get("verified")
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment payload." }, { status: 400 });
  }

  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || !["assistant", "admin", "super_admin"].includes(context.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { data: payment } = await client.from("payments").select("appointment_id").eq("id", parsed.data.paymentId).single();
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  const { error } = await client.from("payments").update({
    verified: parsed.data.verified,
    verified_by: context.id
  }).eq("id", parsed.data.paymentId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await client.from("appointments").update({
    payment_status: parsed.data.verified ? "verified" : "rejected",
    status: parsed.data.verified ? "confirmed" : "cancelled"
  }).eq("id", payment.appointment_id);

  return NextResponse.json({ ok: true });
}
