import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";
import { ROLES } from "@/lib/roles";


type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};
export default async function RegisterPage({
  searchParams
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;
  const roleOptions = ROLES.filter((role) => role !== "admin" && role !== "super_admin");

  return (
    <>
      <SiteHeader />
      <Container className="py-16">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          <div className="surface p-8">
            <div className="label">Create account</div>
            <h1 className="hero-title mt-4 text-5xl">Register for Doctor Hub</h1>
            <p className="mt-4 text-slate-600">
              Patients, doctors, and assistants can register here. Admin and super admin roles are assigned separately.
            </p>
            {error ? (
              <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            ) : null}
            <form action="/api/auth/register" method="post" className="mt-8 space-y-4">
              <div>
                <label className="label">Account type</label>
                <select className="input mt-2" name="role" defaultValue="patient">
                  {roleOptions.map((role) => (
                    <option key={role} value={role}>
                      {role === "patient" ? "Patient" : role === "doctor" ? "Doctor" : "Assistant"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Full name</label>
                <input className="input mt-2" type="text" name="name" required minLength={2} maxLength={120} />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input mt-2" type="email" name="email" required />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input mt-2" type="password" name="password" required minLength={8} />
              </div>
              <button className="button-primary w-full" type="submit">
                Create account
              </button>
            </form>
          </div>
          <div className="surface-muted p-8">
            <h2 className="hero-title text-4xl">Role-based access</h2>
            <p className="mt-4 text-sm leading-6 text-slate-700">
              After sign-up you land in the workspace for your role. Admin users can still promote accounts later from the user management page.
            </p>
            <div className="mt-8 grid gap-3 text-sm">
              <Link href="/patient/dashboard" className="surface p-4">
                Patient pages
              </Link>
              <Link href="/doctor/dashboard" className="surface p-4">
                Doctor pages
              </Link>
              <Link href="/assistant/dashboard" className="surface p-4">
                Assistant pages
              </Link>
            </div>
            <div className="mt-8">
              <Link href="/login" className="button-secondary">
                I already have an account
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
