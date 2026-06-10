import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    sent?: string;
  }>;
};

export default async function ForgotPasswordPage({
  searchParams
}: PageProps) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <Container className="py-16">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          <div className="surface p-8">
            <div className="label">Recovery</div>
            <h1 className="hero-title mt-4 text-5xl">Reset your password</h1>
            <p className="mt-4 text-slate-600">
              We will email a recovery link that lets you set a new password.
            </p>
            {params?.sent ? (
              <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Recovery email sent. Check your inbox.
              </p>
            ) : null}
            {params?.error ? (
              <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {params.error}
              </p>
            ) : null}
            <form action="/api/auth/forgot-password" method="post" className="mt-8 space-y-4">
              <div>
                <label className="label">Email</label>
                <input className="input mt-2" type="email" name="email" required />
              </div>
              <button className="button-primary w-full" type="submit">
                Send recovery email
              </button>
            </form>
            <div className="mt-4 text-sm text-slate-600">
              <Link href="/login" className="underline underline-offset-4">
                Back to login
              </Link>
            </div>
          </div>
          <div className="surface-muted p-8">
            <h2 className="hero-title text-4xl">What happens next</h2>
            <p className="mt-4 text-sm leading-6 text-slate-700">
              The recovery link takes you to a password reset page where you can set a new password securely.
            </p>
          </div>
        </div>
      </Container>
    </>
  );
}
