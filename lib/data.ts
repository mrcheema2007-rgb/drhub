import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { doctorSearchSchema } from "@/lib/validators";
import { getCurrentUserContext } from "@/lib/auth";

export async function searchDoctors(input: unknown) {
  const filters = doctorSearchSchema.parse(input);
  const supabase = createSupabaseServerClient();

  let query = supabase
    .from("doctors")
    .select(
      "id,specialization,disease_tags,experience,rating,clinics(id,name,location,address)"
    )
    .order("rating", { ascending: false });

  if (filters.disease) {
    query = query.overlaps("disease_tags", [filters.disease]);
  }

  if (filters.type !== "all") {
    query = query.eq("specialization", filters.type);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getPatientDashboardData() {
  const supabase = createSupabaseServerClient();
  const context = await getCurrentUserContext(supabase);

  if (!context) {
    return null;
  }

  const admin = createSupabaseAdminClient();
  const { data: patient } = await admin
    .from("patients")
    .select("id,name")
    .eq("user_id", context.id)
    .maybeSingle();

  if (!patient) {
    return null;
  }

  const [appointments, history, prescriptions] = await Promise.all([
    supabase
      .from("appointments")
      .select("id,date,time,status,payment_status,notes,doctor_id,doctors(id,specialization,clinics(id,name,location,address))")
      .eq("patient_id", patient.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("medical_history")
      .select("id,notes,attachments_url,created_at,doctor_id,doctors(id,specialization)")
      .eq("patient_id", patient.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("prescriptions")
      .select("id,content,pdf_url,created_at,doctor_id,doctors(id,specialization)")
      .eq("patient_id", patient.id)
      .order("created_at", { ascending: false })
      .limit(8)
  ]);

  return {
    context,
    patient,
    appointments: appointments.data ?? [],
    history: history.data ?? [],
    prescriptions: prescriptions.data ?? []
  };
}

export async function getDoctorDashboardData() {
  const supabase = createSupabaseServerClient();
  const context = await getCurrentUserContext(supabase);

  if (!context) {
    return null;
  }

  const admin = createSupabaseAdminClient();
  const { data: doctor } = await admin
    .from("doctors")
    .select("id,user_id,specialization,disease_tags,experience,rating,clinic_id,clinics(id,name,location,address)")
    .eq("user_id", context.id)
    .maybeSingle();

  if (!doctor) {
    return null;
  }

  const [appointments, schedule] = await Promise.all([
    supabase
      .from("appointments")
      .select("id,date,time,status,payment_status,notes,patients(id,name),payments(id,verified)")
      .eq("doctor_id", doctor.id)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("doctor_schedules")
      .select("id,day_of_week,start_time,end_time,is_available")
      .eq("doctor_id", doctor.id)
      .order("day_of_week", { ascending: true })
  ]);

  return {
    context,
    doctor,
    appointments: appointments.data ?? [],
    schedule: schedule.data ?? []
  };
}

export async function getAssistantDashboardData() {
  const supabase = createSupabaseServerClient();
  const context = await getCurrentUserContext(supabase);

  if (!context) {
    return null;
  }

  const admin = createSupabaseAdminClient();
  const { data: assistant } = await admin
    .from("assistants")
    .select("id,user_id,clinic_id,assigned_doctor_id,clinics(id,name,location,address),doctors(id,specialization)")
    .eq("user_id", context.id)
    .maybeSingle();

  if (!assistant) {
    return null;
  }

  const [payments, appointments] = await Promise.all([
    supabase
      .from("payments")
      .select("id,amount,verified,created_at,verified_by,appointment_id,appointments(id,date,time,status,doctor_id,patients(id,name),doctors(id,specialization)),patients(id,name)")
      .eq("appointments.doctor_id", assistant.assigned_doctor_id ?? "")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("appointments")
      .select("id,date,time,status,payment_status,patients(id,name),doctors(id,specialization)")
      .eq("doctor_id", assistant.assigned_doctor_id ?? "")
      .order("created_at", { ascending: false })
      .limit(20)
  ]);

  return {
    context,
    assistant,
    payments: payments.data ?? [],
    appointments: appointments.data ?? []
  };
}

export async function getAdminAnalytics() {
  const supabase = createSupabaseAdminClient();

  const [users, doctors, patients, appointments, payments, prescriptions] = await Promise.all([
    supabase.from("users").select("id", { count: "exact", head: true }),
    supabase.from("doctors").select("id", { count: "exact", head: true }),
    supabase.from("patients").select("id", { count: "exact", head: true }),
    supabase.from("appointments").select("id", { count: "exact", head: true }),
    supabase.from("payments").select("id", { count: "exact", head: true }),
    supabase.from("prescriptions").select("id", { count: "exact", head: true })
  ]);

  return {
    users: users.count ?? 0,
    doctors: doctors.count ?? 0,
    patients: patients.count ?? 0,
    appointments: appointments.count ?? 0,
    payments: payments.count ?? 0,
    prescriptions: prescriptions.count ?? 0
  };
}

export async function getAdminUsers() {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("id,email,role,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}
