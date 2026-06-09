import { Buffer } from "node:buffer";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/auth";
import {
  appointmentSchema,
  historyNoteSchema,
  paymentUploadSchema,
  paymentVerifySchema,
  prescriptionSchema,
  roleUpdateSchema,
  scheduleSchema
} from "@/lib/validators";
import { STORAGE_BUCKETS } from "@/lib/constants";

async function toBytes(file: File) {
  return Buffer.from(await file.arrayBuffer());
}

async function getPatientIdForUser(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("patients").select("id,name").eq("user_id", userId).maybeSingle();
  return data ?? null;
}

async function getDoctorIdForUser(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("doctors").select("id").eq("user_id", userId).maybeSingle();
  return data ?? null;
}

export async function createPatientProfileAfterRegister(userId: string, name: string) {
  const admin = createSupabaseAdminClient();
  await admin
    .from("patients")
    .upsert(
      {
        user_id: userId,
        name,
        age: null,
        gender: null,
        phone: "",
        address: ""
      },
      { onConflict: "user_id" }
    );
}

export async function createDoctorProfileAfterRegister(userId: string) {
  const admin = createSupabaseAdminClient();
  await admin
    .from("doctors")
    .upsert(
      {
        user_id: userId,
        specialization: "allopathic",
        disease_tags: [],
        experience: 0,
        rating: 0
      },
      { onConflict: "user_id" }
    );
}

export async function createAssistantProfileAfterRegister(userId: string) {
  const admin = createSupabaseAdminClient();
  await admin
    .from("assistants")
    .upsert(
      {
        user_id: userId,
        clinic_id: null,
        assigned_doctor_id: null
      },
      { onConflict: "user_id" }
    );
}

export async function bookAppointment(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context) {
    throw new Error("You must be signed in to book an appointment.");
  }
  const payload = appointmentSchema.parse({
    doctorId: formData.get("doctorId"),
    date: formData.get("date"),
    time: formData.get("time"),
    notes: formData.get("notes")
  });

  const patient = await getPatientIdForUser(context.id);
  if (!patient) {
    throw new Error("Patient profile not found.");
  }

  const { error } = await client.from("appointments").insert({
    patient_id: patient.id,
    doctor_id: payload.doctorId,
    date: payload.date,
    time: payload.time,
    notes: payload.notes || "",
    status: "pending",
    payment_status: "pending"
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function uploadMedicalReport(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context) {
    throw new Error("You must be signed in to upload reports.");
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new Error("A report file is required.");
  }

  const notes = String(formData.get("notes") ?? "Patient uploaded medical report");
  const patient = await getPatientIdForUser(context.id);
  if (!patient) {
    throw new Error("Patient profile not found.");
  }

  const admin = createSupabaseAdminClient();
  const path = `${context.id}/${crypto.randomUUID()}-${file.name}`;
  const upload = await admin.storage
    .from(STORAGE_BUCKETS.medicalReports)
    .upload(path, await toBytes(file), {
      contentType: file.type || "application/octet-stream",
      upsert: false
    });

  if (upload.error) {
    throw new Error(upload.error.message);
  }

  const { error } = await client.from("medical_history").insert({
    patient_id: patient.id,
    doctor_id: null,
    notes,
    attachments_url: upload.data.path
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function uploadPaymentScreenshot(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context) {
    throw new Error("You must be signed in to upload payment proof.");
  }

  const payload = paymentUploadSchema.parse({
    appointmentId: formData.get("appointmentId"),
    amount: formData.get("amount"),
    fileName: String(formData.get("fileName") ?? ""),
    contentType: String(formData.get("contentType") ?? "")
  });

  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new Error("Payment screenshot is required.");
  }

  const patient = await getPatientIdForUser(context.id);
  if (!patient) {
    throw new Error("Patient profile not found.");
  }

  const admin = createSupabaseAdminClient();
  const { data: appointment } = await admin
    .from("appointments")
    .select("id,patient_id")
    .eq("id", payload.appointmentId)
    .single();

  if (!appointment || appointment.patient_id !== patient.id) {
    throw new Error("Appointment not found for this patient.");
  }

  const path = `${context.id}/${appointment.id}/${crypto.randomUUID()}-${payload.fileName}`;
  const upload = await admin.storage.from(STORAGE_BUCKETS.paymentScreenshots).upload(path, await toBytes(file), {
    contentType: payload.contentType || file.type || "application/octet-stream",
    upsert: false
  });

  if (upload.error) {
    throw new Error(upload.error.message);
  }

  const existing = await admin.from("payments").select("id").eq("appointment_id", appointment.id).maybeSingle();
  if (existing.data?.id) {
    const { error } = await admin
      .from("payments")
      .update({
        amount: payload.amount,
        screenshot_url: upload.data.path,
        verified: false,
        verified_by: null
      })
      .eq("id", existing.data.id);
    if (error) {
      throw new Error(error.message);
    }
  } else {
    const { error } = await admin.from("payments").insert({
      appointment_id: appointment.id,
      patient_id: patient.id,
      amount: payload.amount,
      screenshot_url: upload.data.path,
      verified: false
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  await admin
    .from("appointments")
    .update({ payment_status: "pending_verification" })
    .eq("id", appointment.id);
}

export async function verifyPayment(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || (context.role !== "assistant" && context.role !== "admin" && context.role !== "super_admin")) {
    throw new Error("Only assistants or admins can verify payments.");
  }

  const payload = paymentVerifySchema.parse({
    paymentId: formData.get("paymentId"),
    verified: formData.get("verified")
  });

  const { data: payment } = await client.from("payments").select("id,appointment_id").eq("id", payload.paymentId).single();
  if (!payment) {
    throw new Error("Payment not found.");
  }

  const { error } = await client
    .from("payments")
    .update({
      verified: payload.verified,
      verified_by: context.id
    })
    .eq("id", payload.paymentId);

  if (error) {
    throw new Error(error.message);
  }

  await client.from("appointments").update({
    payment_status: payload.verified ? "verified" : "rejected",
    status: payload.verified ? "confirmed" : "cancelled"
  }).eq("id", payment.appointment_id);
}

export async function createPrescription(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || (context.role !== "doctor" && context.role !== "admin" && context.role !== "super_admin")) {
    throw new Error("Only doctors can create prescriptions.");
  }

  const payload = prescriptionSchema.parse({
    appointmentId: formData.get("appointmentId"),
    patientId: formData.get("patientId"),
    content: formData.get("content"),
    pdfUrl: formData.get("pdfUrl")
  });

  const doctor = await getDoctorIdForUser(context.id);
  if (!doctor) {
    throw new Error("Doctor profile not found.");
  }

  const { error } = await client.from("prescriptions").insert({
    doctor_id: doctor.id,
    patient_id: payload.patientId,
    appointment_id: payload.appointmentId,
    content: payload.content,
    pdf_url: payload.pdfUrl || null
  });

  if (error) {
    throw new Error(error.message);
  }

  await client
    .from("appointments")
    .update({ status: "completed" })
    .eq("id", payload.appointmentId);
}

export async function appendMedicalNote(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || (context.role !== "doctor" && context.role !== "admin" && context.role !== "super_admin")) {
    throw new Error("Only doctors can add medical notes.");
  }

  const payload = historyNoteSchema.parse({
    patientId: formData.get("patientId"),
    notes: formData.get("notes"),
    attachmentsUrl: formData.get("attachmentsUrl")
  });

  const doctor = await getDoctorIdForUser(context.id);
  if (!doctor && context.role === "doctor") {
    throw new Error("Doctor profile not found.");
  }

  const { error } = await client.from("medical_history").insert({
    patient_id: payload.patientId,
    doctor_id: doctor?.id ?? null,
    notes: payload.notes,
    attachments_url: payload.attachmentsUrl || null
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function upsertSchedule(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || (context.role !== "doctor" && context.role !== "admin" && context.role !== "super_admin")) {
    throw new Error("Only doctors can manage schedules.");
  }

  const payload = scheduleSchema.parse({
    dayOfWeek: formData.get("dayOfWeek"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    isAvailable: formData.get("isAvailable")
  });

  const doctor = await getDoctorIdForUser(context.id);
  if (!doctor && context.role === "doctor") {
    throw new Error("Doctor profile not found.");
  }

  const { error } = await client.from("doctor_schedules").insert({
    doctor_id: doctor?.id ?? formData.get("doctorId"),
    day_of_week: payload.dayOfWeek,
    start_time: payload.startTime,
    end_time: payload.endTime,
    is_available: payload.isAvailable
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateRole(formData: FormData) {
  const client = createSupabaseServerClient();
  const context = await getCurrentUserContext(client);
  if (!context || (context.role !== "admin" && context.role !== "super_admin")) {
    throw new Error("Only admins can update roles.");
  }

  const payload = roleUpdateSchema.parse({
    userId: formData.get("userId"),
    role: formData.get("role")
  });

  const { error } = await client.from("users").update({ role: payload.role }).eq("id", payload.userId);
  if (error) {
    throw new Error(error.message);
  }

  if (payload.role === "doctor") {
    await createDoctorProfileAfterRegister(payload.userId);
  }

  if (payload.role === "assistant") {
    await createAssistantProfileAfterRegister(payload.userId);
  }

  if (payload.role === "patient") {
    const { data: user } = await client.from("users").select("email").eq("id", payload.userId).single();
    const fallbackName = user?.email?.split("@")[0] || "Patient";
    await createPatientProfileAfterRegister(payload.userId, fallbackName);
  }
}
