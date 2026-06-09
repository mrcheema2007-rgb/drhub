import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { uploadMedicalReportAction } from "@/app/actions";

export default function PatientUploadReportPage({
  searchParams
}: {
  searchParams?: { error?: string };
}) {
  return (
    <DashboardShell
      title="Patient"
      description="Upload medical reports securely."
      active="/patient/upload-report"
    >
      <SectionHeading
        eyebrow="Uploads"
        title="Add medical reports"
        description="Reports should be stored in the private medical-reports bucket with access controlled by storage policies."
      />
      {searchParams?.error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {searchParams.error}
        </div>
      ) : null}
      <div className="surface p-6">
        <form className="space-y-4" action={uploadMedicalReportAction} encType="multipart/form-data">
          <div>
            <label className="label">Notes</label>
            <input className="input mt-2" name="notes" placeholder="Scan, lab result, or x-ray details" />
          </div>
          <div>
            <label className="label">Report file</label>
            <input className="input mt-2" type="file" name="file" accept=".pdf,image/*" required />
          </div>
          <button className="button-primary" type="submit">
            Upload report
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
