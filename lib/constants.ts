export const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/doctors",
  "/unauthorized",
  "/api/auth/login",
  "/api/auth/register",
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
