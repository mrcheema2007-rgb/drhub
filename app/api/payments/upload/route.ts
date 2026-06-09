import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);

  if (!context) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const appointmentId = String(formData.get("appointmentId") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const file = formData.get("file");

  if (!appointmentId || !amount || !(file instanceof File)) {
    const url = new URL("/patient/appointments", request.url);
    url.searchParams.set("error", "Missing upload fields.");
    return NextResponse.redirect(url);
  }

  const { data: patient } = await client.from("patients").select("id").eq("user_id", context.id).single();
  const { data: appointment } = await client.from("appointments").select("id,patient_id").eq("id", appointmentId).single();

  if (!patient || !appointment || appointment.patient_id !== patient.id) {
    return NextResponse.redirect(new URL("/patient/appointments?error=invalid-appointment", request.url));
  }

  const admin = createSupabaseAdminClient();
  const path = `${context.id}/${appointment.id}/${crypto.randomUUID()}-${file.name}`;
  const upload = await admin.storage.from("payment-screenshots").upload(path, new Uint8Array(await file.arrayBuffer()), {
    contentType: file.type || "application/octet-stream"
  });

  if (upload.error) {
    return NextResponse.json({ error: upload.error.message }, { status: 400 });
  }

  await admin.from("payments").upsert(
    {
      appointment_id: appointment.id,
      patient_id: patient.id,
      amount,
      screenshot_url: upload.data.path,
      verified: false
    },
    { onConflict: "appointment_id" }
  );

  await admin.from("appointments").update({ payment_status: "pending_verification" }).eq("id", appointment.id);

  return NextResponse.redirect(new URL("/patient/appointments?uploaded=1", request.url));
}
