import { z } from "zod";
import { SPECIALIZATION_FILTERS } from "@/lib/constants";
import { ROLES } from "@/lib/roles";

export const emailSchema = z.string().trim().email();

export const authSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const passwordResetSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const registerSchema = authSchema.extend({
  role: z.enum(ROLES).default("patient"),
  name: z.string().trim().min(2).max(120)
});

export const doctorSearchSchema = z.object({
  disease: z.string().trim().max(120).optional().default(""),
  type: z.enum(SPECIALIZATION_FILTERS).optional().default("all")
});

export const appointmentSchema = z.object({
  doctorId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().trim().max(1000).optional().default("")
});

export const paymentUploadSchema = z.object({
  appointmentId: z.string().uuid(),
  amount: z.coerce.number().positive()
});

export const paymentVerifySchema = z.object({
  paymentId: z.string().uuid(),
  verified: z.coerce.boolean().default(true)
});

export const prescriptionSchema = z.object({
  appointmentId: z.string().uuid(),
  patientId: z.string().uuid(),
  content: z.string().trim().min(10),
  pdfUrl: z.string().url().optional().or(z.literal(""))
});

export const historyNoteSchema = z.object({
  patientId: z.string().uuid(),
  notes: z.string().trim().min(5),
  attachmentsUrl: z.string().url().optional().or(z.literal(""))
});

export const scheduleSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  isAvailable: z.coerce.boolean().default(true)
});

export const roleUpdateSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(ROLES)
});
