import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { appointmentSchema } from "@/lib/validators";
import { getCurrentUserContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = appointmentSchema.safeParse({
    doctorId: formData.get("doctorId"),
    date: formData.get("date"),
    time: formData.get("time"),
    notes: formData.get("notes")
  });

  if (!parsed.success) {
    const url = new URL("/patient/appointments", request.url);
    url.searchParams.set("error", parsed.error.issues[0]?.message ?? "Invalid appointment data.");
    return NextResponse.redirect(url);
  }

  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);

  if (!context || context.role !== "patient") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { data: patient } = await client.from("patients").select("id").eq("user_id", context.id).single();
  if (!patient) {
    return NextResponse.redirect(new URL("/patient/dashboard?error=profile-missing", request.url));
  }

  const { error } = await client.from("appointments").insert({
    patient_id: patient.id,
    doctor_id: parsed.data.doctorId,
    date: parsed.data.date,
    time: parsed.data.time,
    notes: parsed.data.notes || "",
    status: "pending",
    payment_status: "pending"
  });

  if (error) {
    const url = new URL("/patient/appointments", request.url);
    url.searchParams.set("error", error.message);
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL("/patient/appointments?created=1", request.url));
}
