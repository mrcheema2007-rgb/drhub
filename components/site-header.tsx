import Link from "next/link";
import { Container } from "@/components/container";

const nav = [
  { href: "/doctors", label: "Find Doctors" },
  { href: "/patient/dashboard", label: "Patient" },
  { href: "/doctor/dashboard", label: "Doctor" },
  { href: "/assistant/dashboard", label: "Assistant" },
  { href: "/admin/users", label: "Admin" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-white/70 backdrop-blur-xl">
      <Container className="flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-lg font-bold text-white">
            DH
          </span>
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Doctor Hub
            </div>
            <div className="text-xs text-slate-500">
              Secure healthcare platform
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href as any} className="transition hover:text-slate-900">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="button-secondary">
            Log in
          </Link>
          <Link href="/register" className="button-primary">
            Join now
          </Link>
        </div>
      </Container>
    </header>
  );
}
