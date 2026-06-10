import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getDoctorDashboardData } from "@/lib/data";

export default async function DoctorAppointmentsPage() {
  const data = await getDoctorDashboardData();

  return (
    <DashboardShell
      title="Doctor"
      description="Appointment review and management."
      active="/doctor/appointments"
    >
      <SectionHeading
        eyebrow="Appointments"
        title="Review booked consultations"
        description="Confirm or complete visits according to the payment and consultation flow."
      />
      <div className="surface p-6">
        <div className="grid gap-3">
          {data?.appointments.map((appointment: any) => (
            <div key={appointment.id} className="surface-muted p-4 text-sm">
              <div className="font-semibold text-slate-950">
                {appointment.date} {appointment.time}
              </div>
              <div className="mt-1 text-slate-600">
                Status: {appointment.status} | Payment: {appointment.payment_status}
              </div>
              <div className="mt-1 text-slate-600">
                {(() => {
                  const patient = Array.isArray(appointment.patients)
                    ? appointment.patients[0]
                    : appointment.patients;
                  return <>Patient: {patient?.name ?? "Unknown"}</>;
                })()}
              </div>
            </div>
          ))}
          {!data?.appointments.length ? (
            <div className="text-sm text-slate-600">No appointments yet.</div>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
