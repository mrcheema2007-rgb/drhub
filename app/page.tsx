import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";

const treatmentTypes = [
  "Allopathic",
  "Homeopathic",
  "Herbal"
];

const roles = [
  {
    title: "Patients",
    description: "Search specialists by disease and treatment type, book appointments, upload reports, and review prescriptions.",
    href: "/patient/dashboard"
  },
  {
    title: "Doctors",
    description: "Manage availability, approve consults, create prescriptions, and maintain patient history.",
    href: "/doctor/dashboard"
  },
  {
    title: "Assistants",
    description: "Verify payments, approve appointments, and keep the clinic flow moving.",
    href: "/assistant/dashboard"
  },
  {
    title: "Administrators",
    description: "Oversee users, approvals, and platform-wide analytics.",
    href: "/admin/analytics"
  }
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <Container className="py-16 sm:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-8">
                <span className="chip">Healthcare operations, simplified</span>
                <div className="space-y-5">
                  <h1 className="hero-title max-w-4xl text-5xl leading-none text-slate-950 sm:text-6xl lg:text-7xl">
                    Doctor Hub keeps consultation, payments, and patient history in one secure place.
                  </h1>
                  <p className="max-w-2xl text-lg leading-8 text-slate-600">
                    Built with Next.js, Supabase, Tailwind CSS, and strict role-based access control for a production-ready clinical workflow.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/doctors" className="button-primary">
                    Search doctors
                  </Link>
                  <Link href="/register" className="button-secondary">
                    Create account
                  </Link>
                </div>
                <div className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
                  {treatmentTypes.map((item) => (
                    <div key={item} className="surface-muted px-4 py-4 text-sm font-medium text-slate-700">
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface p-6">
                <SectionHeading
                  eyebrow="Workflow"
                  title="Appointment and history flow"
                  description="Patients search by disease and treatment type, upload payment proof, assistants verify, and doctors add immutable prescriptions."
                />
                <div className="mt-6 grid gap-3">
                  {[
                    "Search doctors by treatment style and symptoms",
                    "Book appointment and upload payment screenshot",
                    "Assistant verifies the payment and confirms the visit",
                    "Doctor writes prescription and history updates automatically"
                  ].map((step, index) => (
                    <div key={step} className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                        {index + 1}
                      </div>
                      <p className="text-sm leading-6 text-slate-700">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section className="pb-8">
          <Container>
            <SectionHeading
              eyebrow="Roles"
              title="Every team member gets a focused workspace"
              description="Dashboards are role-aware and only expose the operations each user is allowed to perform."
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {roles.map((role) => (
                <Link key={role.title} href={role.href as any} className="surface p-6 transition hover:-translate-y-1">
                  <h3 className="text-xl font-semibold text-slate-950">{role.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{role.description}</p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      </main>
    </>
  );
}
