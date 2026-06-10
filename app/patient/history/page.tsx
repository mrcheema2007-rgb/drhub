import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getPatientDashboardData } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export default async function PatientHistoryPage() {
  const data = await getPatientDashboardData();

  return (
    <DashboardShell
      title="Patient"
      description="Read-only medical history."
      active="/patient/history"
    >
      <SectionHeading
        eyebrow="History"
        title="Your medical history is append-only"
        description="Doctors can append new notes and prescriptions, but the record cannot be edited or deleted."
      />
      <div className="surface p-6">
        <div className="grid gap-3">
          {data?.history.map((entry: any) => (
            <div key={entry.id} className="surface-muted p-4">
              <div className="flex items-center justify-between gap-4 text-sm">
                <strong>{formatDate(entry.created_at)}</strong>
                <span className="text-slate-500">
                  {(() => {
                    const doctor = Array.isArray(entry.doctors) ? entry.doctors[0] : entry.doctors;
                    return doctor?.specialization ?? "Doctor record";
                  })()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">{entry.notes}</p>
              {entry.attachments_url ? (
                <p className="mt-2 text-xs text-slate-500">
                  Attachment: {entry.attachments_url}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
