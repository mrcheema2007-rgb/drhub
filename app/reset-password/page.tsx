import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ResetPasswordPage({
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
            <h1 className="hero-title mt-4 text-5xl">Choose a new password</h1>
            <p className="mt-4 text-slate-600">
              Use this page from your recovery email link to update your account password.
            </p>
            {params?.error ? (
              <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {params.error}
              </p>
            ) : null}
            <form action="/api/auth/reset-password" method="post" className="mt-8 space-y-4">
              <div>
                <label className="label">New password</label>
                <input className="input mt-2" type="password" name="password" required minLength={8} />
              </div>
              <button className="button-primary w-full" type="submit">
                Update password
              </button>
            </form>
            <div className="mt-4 text-sm text-slate-600">
              <Link href="/login" className="underline underline-offset-4">
                Back to login
              </Link>
            </div>
          </div>
          <div className="surface-muted p-8">
            <h2 className="hero-title text-4xl">After update</h2>
            <p className="mt-4 text-sm leading-6 text-slate-700">
              You will be sent back to login after the password is changed.
            </p>
          </div>
        </div>
      </Container>
    </>
  );
}
