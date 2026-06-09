import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getDoctorDashboardData } from "@/lib/data";

export default async function DoctorDashboardPage() {
  const data = await getDoctorDashboardData();

  return (
    <DashboardShell
      title="Doctor"
      description="Manage patients, appointments, and prescriptions."
      active="/doctor/dashboard"
    >
      <SectionHeading
        eyebrow="Doctor view"
        title="Daily consult workspace"
        description="Approve care, write prescriptions, and keep history accurate."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { label: "Appointments", value: data?.appointments.length ?? 0 },
          { label: "Schedule slots", value: data?.schedule.length ?? 0 }
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <div className="label">{item.label}</div>
            <div className="mt-3 text-4xl font-semibold text-slate-950">{item.value}</div>
          </div>
        ))}
      </div>
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Recent appointments</h3>
        <div className="mt-4 grid gap-3">
          {data?.appointments.map((appointment: any) => (
            <div key={appointment.id} className="surface-muted p-4 text-sm">
              <div className="font-semibold text-slate-950">
                {appointment.date} {appointment.time}
              </div>
              <div className="mt-1 text-slate-600">
                Status: {appointment.status} | Payment: {appointment.payment_status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
