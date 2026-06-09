import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getPatientDashboardData } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/utils";

export default async function PatientDashboardPage() {
  const data = await getPatientDashboardData();

  return (
    <DashboardShell
      title="Patient"
      description="Book visits, manage reports, and review your own medical record."
      active="/patient/dashboard"
    >
      <SectionHeading
        eyebrow="Patient view"
        title="Your care history in one place"
        description="Appointments, prescriptions, and medical notes are kept read-only for the patient."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { label: "Appointments", value: data?.appointments.length ?? 0 },
          { label: "Notes", value: data?.history.length ?? 0 },
          { label: "Prescriptions", value: data?.prescriptions.length ?? 0 }
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <div className="label">{item.label}</div>
            <div className="mt-3 text-4xl font-semibold text-slate-950">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="surface p-6">
          <h3 className="text-2xl font-semibold">Upcoming appointments</h3>
          <div className="mt-4 space-y-3">
            {data?.appointments.slice(0, 5).map((appointment: any) => (
              <div key={appointment.id} className="surface-muted p-4 text-sm">
                <div className="font-semibold text-slate-950">
                  {formatDate(appointment.date)} at {formatTime(appointment.time)}
                </div>
                <div className="mt-1 text-slate-600">
                  Status: {appointment.status} | Payment: {appointment.payment_status}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-6">
          <h3 className="text-2xl font-semibold">Recent medical history</h3>
          <div className="mt-4 space-y-3">
            {data?.history.slice(0, 5).map((entry: any) => (
              <div key={entry.id} className="surface-muted p-4 text-sm">
                <div className="font-semibold text-slate-950">{formatDate(entry.created_at)}</div>
                <p className="mt-2 text-slate-600">{entry.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
