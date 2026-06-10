import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getDoctorDashboardData } from "@/lib/data";
import { createPrescriptionAction } from "@/app/actions";


type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function DoctorPrescriptionsPage({
  searchParams
}: PageProps) {
  const data = await getDoctorDashboardData();
  const params = await searchParams;

  const error = params?.error;

  return (
    <DashboardShell
      title="Doctor"
      description="Create immutable prescriptions."
      active="/doctor/prescriptions"
    >
      <SectionHeading
        eyebrow="Prescriptions"
        title="Write a new prescription"
        description="Prescription records are immutable once created, and a medical history entry is generated automatically."
      />
      {error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      <div className="surface p-6">
        <form action={createPrescriptionAction} className="grid gap-4 md:grid-cols-2">
          <input className="input" name="appointmentId" placeholder="Appointment UUID" />
          <input className="input" name="patientId" placeholder="Patient UUID" />
          <textarea className="textarea md:col-span-2" name="content" placeholder="Prescription content" />
          <input className="input md:col-span-2" name="pdfUrl" placeholder="Optional PDF URL" />
          <button className="button-primary md:col-span-2" type="submit">
            Save prescription
          </button>
        </form>
      </div>
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Recent consults</h3>
        <div className="mt-4 grid gap-3">
          {data?.appointments.map((appointment: any) => (
            <div key={appointment.id} className="surface-muted p-4 text-sm">
              {appointment.date} {appointment.time}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
