"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  appendMedicalNote,
  bookAppointment,
  createPrescription,
  updateRole,
  upsertSchedule,
  uploadMedicalReport,
  uploadPaymentScreenshot,
  verifyPayment
} from "@/lib/mutations";

async function actionWrapper(action: (formData: FormData) => Promise<void>, successPath: string, formData: FormData) {
  try {
    await action(formData);
    revalidatePath("/");
    revalidatePath("/doctors");
    revalidatePath("/patient/dashboard");
    revalidatePath("/patient/appointments");
    revalidatePath("/patient/history");
    revalidatePath("/patient/upload-report");
    revalidatePath("/doctor/dashboard");
    revalidatePath("/doctor/appointments");
    revalidatePath("/doctor/prescriptions");
    revalidatePath("/doctor/schedule");
    revalidatePath("/assistant/dashboard");
    revalidatePath("/assistant/payments");
    revalidatePath("/admin/users");
    revalidatePath("/admin/analytics");
    redirect(successPath as any);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong.";
    redirect(`${successPath}?error=${encodeURIComponent(message)}` as any);
  }
}

export async function bookAppointmentAction(formData: FormData) {
  "use server";
  await actionWrapper(bookAppointment, "/patient/appointments", formData);
}

export async function uploadMedicalReportAction(formData: FormData) {
  "use server";
  await actionWrapper(uploadMedicalReport, "/patient/upload-report", formData);
}

export async function uploadPaymentAction(formData: FormData) {
  "use server";
  await actionWrapper(uploadPaymentScreenshot, "/patient/appointments", formData);
}

export async function verifyPaymentAction(formData: FormData) {
  "use server";
  await actionWrapper(verifyPayment, "/assistant/payments", formData);
}

export async function createPrescriptionAction(formData: FormData) {
  "use server";
  await actionWrapper(createPrescription, "/doctor/prescriptions", formData);
}

export async function appendMedicalNoteAction(formData: FormData) {
  "use server";
  await actionWrapper(appendMedicalNote, "/doctor/dashboard", formData);
}

export async function upsertScheduleAction(formData: FormData) {
  "use server";
  await actionWrapper(upsertSchedule, "/doctor/schedule", formData);
}

export async function updateRoleAction(formData: FormData) {
  "use server";
  await actionWrapper(updateRole, "/admin/users", formData);
}
