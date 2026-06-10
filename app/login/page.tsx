import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";
type PageProps = {
  searchParams: Promise<{
    error?: string;
    registered?: string;
    reset?: string;
  }>;
};
export default async function LoginPage({
  searchParams
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;
  const registered = params?.registered;
  const reset = params?.reset;

  return (
    <>
      <SiteHeader />
      <Container className="py-16">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          <div className="surface p-8">
            <div className="label">Welcome back</div>
            <h1 className="hero-title mt-4 text-5xl">Log in to Doctor Hub</h1>
            <p className="mt-4 text-slate-600">
              Use your Supabase-authenticated account to access your role-specific dashboard.
            </p>
            {registered ? (
              <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Account created. Log in to continue.
              </p>
            ) : null}
            {reset ? (
              <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Password updated. You can log in with the new password.
              </p>
            ) : null}
            {error ? (
              <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            ) : null}
            <form action="/api/auth/login" method="post" className="mt-8 space-y-4">
              <div>
                <label className="label">Email</label>
                <input className="input mt-2" type="email" name="email" required />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input mt-2" type="password" name="password" required minLength={8} />
              </div>
              <button className="button-primary w-full" type="submit">
                Log in
              </button>
            </form>
            <div className="mt-4 text-sm text-slate-600">
              <Link href={"/forgot-password" as any} className="underline underline-offset-4">
                Forgot your password?
              </Link>
            </div>
          </div>
          <div className="surface-muted p-8">
            <h2 className="hero-title text-4xl">Security first</h2>
            <ul className="mt-6 space-y-4 text-sm leading-6 text-slate-700">
              <li>JWT sessions are managed by Supabase Auth.</li>
              <li>RLS keeps clinical data isolated by role.</li>
              <li>Service role keys stay server-only.</li>
            </ul>
            <div className="mt-8 grid gap-3 text-sm">
              <Link href="/patient/dashboard" className="surface p-4">
                Patient workspace
              </Link>
              <Link href="/doctor/dashboard" className="surface p-4">
                Doctor workspace
              </Link>
              <Link href="/assistant/dashboard" className="surface p-4">
                Assistant workspace
              </Link>
            </div>
            <div className="mt-8">
              <Link href="/register" className="button-secondary">
                Create a new account
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
