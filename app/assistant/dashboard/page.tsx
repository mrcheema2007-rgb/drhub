import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getAssistantDashboardData } from "@/lib/data";

export default async function AssistantDashboardPage() {
  const data = await getAssistantDashboardData();

  return (
    <DashboardShell
      title="Assistant"
      description="Verify payments and keep the queue healthy."
      active="/assistant/dashboard"
    >
      <SectionHeading
        eyebrow="Assistant view"
        title="Payment verification station"
        description="Assistants can verify payments and update appointment status without accessing write paths for clinical content."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { label: "Payments", value: data?.payments.length ?? 0 },
          { label: "Appointments", value: data?.appointments.length ?? 0 }
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <div className="label">{item.label}</div>
            <div className="mt-3 text-4xl font-semibold text-slate-950">{item.value}</div>
          </div>
        ))}
      </div>
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Recent payments</h3>
        <div className="mt-4 grid gap-3">
          {data?.payments.map((payment: any) => (
            <div key={payment.id} className="surface-muted p-4 text-sm">
              Amount: {payment.amount} | Verified: {String(payment.verified)}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
