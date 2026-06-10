import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getDoctorDashboardData } from "@/lib/data";
import { upsertScheduleAction } from "@/app/actions";




type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function DoctorSchedulePage({
  searchParams
}: PageProps) {
  const data = await getDoctorDashboardData();
  const params = await searchParams;
  const error = params?.error;

  return (
    <DashboardShell
      title="Doctor"
      description="Set working hours."
      active="/doctor/schedule"
    >
      <SectionHeading
        eyebrow="Schedule"
        title="Maintain availability windows"
        description="Doctor schedules are role-protected and can be updated only by the owning doctor or an admin."
      />
      {error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      <div className="surface p-6">
        <form action={upsertScheduleAction} className="grid gap-4 md:grid-cols-2">
          <select className="input" name="dayOfWeek" defaultValue="1">
            <option value="0">Sunday</option>
            <option value="1">Monday</option>
            <option value="2">Tuesday</option>
            <option value="3">Wednesday</option>
            <option value="4">Thursday</option>
            <option value="5">Friday</option>
            <option value="6">Saturday</option>
          </select>
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <input type="checkbox" name="isAvailable" defaultChecked />
            Available
          </label>
          <input className="input" name="startTime" type="time" />
          <input className="input" name="endTime" type="time" />
          <button className="button-primary md:col-span-2" type="submit">
            Save schedule
          </button>
        </form>
      </div>
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Current schedule entries</h3>
        <div className="mt-4 grid gap-3">
          {data?.schedule.map((slot: any) => (
            <div key={slot.id} className="surface-muted p-4 text-sm">
              Day {slot.day_of_week}: {slot.start_time} - {slot.end_time}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
