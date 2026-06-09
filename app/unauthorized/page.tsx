import Link from "next/link";
import { Container } from "@/components/container";
import { SiteHeader } from "@/components/site-header";

export default function UnauthorizedPage() {
  return (
    <>
      <SiteHeader />
      <Container className="py-16">
        <div className="surface mx-auto max-w-2xl p-10 text-center">
          <div className="label">Access restricted</div>
          <h1 className="hero-title mt-4 text-5xl">You are not authorized for this area.</h1>
          <p className="mt-4 text-slate-600">
            Please log in with an account that has the correct role.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/login" className="button-primary">
              Log in
            </Link>
            <Link href="/" className="button-secondary">
              Go home
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
