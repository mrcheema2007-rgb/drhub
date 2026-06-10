import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";
import { searchDoctors } from "@/lib/data";

type PageProps = {
  searchParams: Promise<{
    disease?: string;
    type?: string;
  }>;
};
export default async function DoctorsPage({
  searchParams
}: PageProps) {
  const params = await searchParams;

  const doctors = await searchDoctors({
    disease: params?.disease ?? "",
    type: params?.type ?? "all",
  });

  return (
    <>
      <SiteHeader />
      <Container className="py-12">
        <div className="surface p-6">
          <div className="label">Find care</div>
          <h1 className="hero-title mt-3 text-5xl">Search doctors by disease and treatment type</h1>
          <form className="mt-8 grid gap-4 md:grid-cols-[1fr_220px_auto]">
            <input className="input" name="disease" defaultValue={params?.disease ?? ""} placeholder="fever, allergy, diabetes..." />
            <select className="input" name="type" defaultValue={params?.type ?? "all"}>
              <option value="all">All treatment types</option>
              <option value="allopathic">Allopathic</option>
              <option value="homeopathic">Homeopathic</option>
              <option value="herbal">Herbal</option>
            </select>
            <button className="button-primary" type="submit">
              Search
            </button>
          </form>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {doctors.map((doctor: any) => (
            <article key={doctor.id} className="surface p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="label">{doctor.specialization}</div>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                    Doctor {String(doctor.id).slice(0, 8)}
                  </h2>
                </div>
                <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Rating {doctor.rating}
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Disease tags: {(doctor.disease_tags ?? []).join(", ") || "No tags yet"}
              </p>
              <div className="mt-4 grid gap-2 text-sm text-slate-700">
                <div>Experience: {doctor.experience} years</div>
                {(() => {
                  const clinic = Array.isArray(doctor.clinics) ? doctor.clinics[0] : doctor.clinics;
                  return (
                    <>
                      <div>Clinic: {clinic?.name ?? "Clinic pending"}</div>
                      <div>Location: {clinic?.location ?? "N/A"}</div>
                    </>
                  );
                })()}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/patient/appointments?doctorId=${doctor.id}`} className="button-primary">
                  Book appointment
                </Link>
                <span className="surface-muted px-4 py-3 text-sm">
                  Tags: {(doctor.disease_tags ?? []).join(", ") || "No tags yet"}
                </span>
              </div>
            </article>
          ))}
          {!doctors.length ? (
            <div className="surface p-6 text-sm text-slate-600">No doctors matched the selected filters.</div>
          ) : null}
        </div>
      </Container>
    </>
  );
}
