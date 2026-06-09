import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getAdminAnalytics } from "@/lib/data";

export default async function AdminAnalyticsPage() {
  const stats = await getAdminAnalytics();

  return (
    <DashboardShell
      title="Admin"
      description="Platform analytics."
      active="/admin/analytics"
    >
      <SectionHeading
        eyebrow="Analytics"
        title="Operational snapshot"
        description="These counts are sourced from the Supabase database using the admin client."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { label: "Users", value: stats.users },
          { label: "Doctors", value: stats.doctors },
          { label: "Patients", value: stats.patients },
          { label: "Appointments", value: stats.appointments },
          { label: "Payments", value: stats.payments },
          { label: "Prescriptions", value: stats.prescriptions }
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <div className="label">{item.label}</div>
            <div className="mt-3 text-4xl font-semibold text-slate-950">{item.value}</div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
