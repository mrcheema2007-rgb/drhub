export const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/doctors",
  "/unauthorized",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/doctors",
  "/api/health"
];

export const ROLE_HOME: Record<string, string> = {
  patient: "/patient/dashboard",
  doctor: "/doctor/dashboard",
  assistant: "/assistant/dashboard",
  admin: "/admin/users",
  super_admin: "/admin/users"
};

export const STORAGE_BUCKETS = {
  paymentScreenshots: "payment-screenshots",
  medicalReports: "medical-reports",
  prescriptionsPdf: "prescriptions-pdf"
} as const;

export const SPECIALIZATIONS = ["allopathic", "homeopathic", "herbal"] as const;
export const SPECIALIZATION_FILTERS = ["all", ...SPECIALIZATIONS] as const;
