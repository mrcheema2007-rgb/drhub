import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getPatientDashboardData } from "@/lib/data";
import { bookAppointmentAction, uploadPaymentAction } from "@/app/actions";
type PageProps = {
  searchParams: Promise<{
    error?: string;
    doctorId?: string;
    created?: string;
    uploaded?: string;
  }>;
};
export default async function PatientAppointmentsPage({
  searchParams
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;  
  const selectedDoctorId = params?.doctorId ?? "";
  const data = await getPatientDashboardData();

  return (
    <DashboardShell
      title="Patient"
      description="Book and track appointments."
      active="/patient/appointments"
    >
      <SectionHeading
        eyebrow="Appointments"
        title="Schedule care and manage visit status"
        description="Appointments are created in pending state and confirmed after assistant payment verification."
      />
      {error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {params?.created ? (
        <div className="surface border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Appointment request submitted.
        </div>
      ) : null}
      {params?.uploaded ? (
        <div className="surface border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Payment screenshot uploaded for verification.
        </div>
      ) : null}
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Book a new appointment</h3>
        <p className="mt-2 text-sm text-slate-600">
          Use the doctors page to find the right specialist, then submit a booking request.
        </p>
        <form action={bookAppointmentAction} className="mt-6 grid gap-4 md:grid-cols-2">
          <input className="input md:col-span-2" name="doctorId" placeholder="Doctor UUID" defaultValue={selectedDoctorId} required />
          <input className="input" type="date" name="date" required />
          <input className="input" type="time" name="time" required />
          <input className="input md:col-span-2" name="notes" placeholder="Reason for visit" />
          <button className="button-primary md:col-span-2" type="submit">
            Request appointment
          </button>
        </form>
        <div className="mt-6">
          <Link href="/doctors" className="button-secondary">
            Browse doctors
          </Link>
        </div>
      </div>

      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">My appointments</h3>
        <div className="mt-4 grid gap-3">
          {data?.appointments.map((appointment: any) => (
            <div key={appointment.id} className="surface-muted p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-950">
                    {appointment.date} {appointment.time}
                  </div>
                  <div className="mt-1 text-slate-600">
                    Status: {appointment.status} | Payment: {appointment.payment_status}
                  </div>
                  <div className="mt-1 text-slate-600">
                    {(() => {
                      const doctor = Array.isArray(appointment.doctors)
                        ? appointment.doctors[0]
                        : appointment.doctors;
                      return <>Doctor: {doctor?.specialization ?? "Selected doctor"}</>;
                    })()}
                  </div>
                </div>
              </div>
              <form action={uploadPaymentAction} className="mt-4 grid gap-3 md:grid-cols-[1fr_160px_auto]">
                <input type="hidden" name="appointmentId" value={appointment.id} />
                <input className="input" type="number" step="0.01" min="0" name="amount" placeholder="Payment amount" required />
                <input className="input" type="file" name="file" accept="image/*,.pdf" required />
                <button className="button-primary" type="submit">
                  Upload payment
                </button>
              </form>
            </div>
          ))}
          {!data?.appointments.length ? (
            <div className="text-sm text-slate-600">No appointments yet. Start by booking a doctor above.</div>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
