import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";
type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};
export default async function LoginPage({
  searchParams
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;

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
          </div>
          <div className="surface-muted p-8">
            <h2 className="hero-title text-4xl">Security first</h2>
            <ul className="mt-6 space-y-4 text-sm leading-6 text-slate-700">
              <li>JWT sessions are managed by Supabase Auth.</li>
              <li>RLS keeps clinical data isolated by role.</li>
              <li>Service role keys stay server-only.</li>
            </ul>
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
