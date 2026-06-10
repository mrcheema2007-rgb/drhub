import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getPatientDashboardData } from "@/lib/data";
import { bookAppointmentAction } from "@/app/actions";
type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};
export default async function PatientAppointmentsPage({
  searchParams
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;  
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
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Book a new appointment</h3>
        <p className="mt-2 text-sm text-slate-600">
          Use the doctors page to find the right specialist, then submit a booking request.
        </p>
        <form action={bookAppointmentAction} className="mt-6 grid gap-4 md:grid-cols-2">
          <input className="input" name="doctorId" placeholder="Doctor UUID" required />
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
