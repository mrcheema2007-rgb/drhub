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
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Assigned clinic</h3>
        {(() => {
          const clinic = Array.isArray(data?.assistant?.clinics)
            ? data?.assistant?.clinics[0]
            : data?.assistant?.clinics;
          const doctor = Array.isArray(data?.assistant?.doctors)
            ? data?.assistant?.doctors[0]
            : data?.assistant?.doctors;

          return (
            <div className="mt-3 text-sm leading-6 text-slate-700">
              <div>{clinic?.name ?? "Clinic not set"}</div>
              <div>{doctor?.specialization ?? "Doctor assignment not set"}</div>
            </div>
          );
        })()}
      </div>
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
          {!data?.payments.length ? (
            <div className="text-sm text-slate-600">No payments assigned yet.</div>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
