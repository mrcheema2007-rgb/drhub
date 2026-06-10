import Link from "next/link";
import { Container } from "@/components/container";
import { cn } from "@/lib/utils";

const dashboardNav = [
  { href: "/patient/dashboard", label: "Dashboard" },
  { href: "/patient/appointments", label: "Appointments" },
  { href: "/patient/history", label: "History" },
  { href: "/patient/upload-report", label: "Upload Report" },
  { href: "/doctor/dashboard", label: "Doctor Dashboard" },
  { href: "/doctor/appointments", label: "Doctor Appointments" },
  { href: "/doctor/prescriptions", label: "Prescriptions" },
  { href: "/doctor/schedule", label: "Schedule" },
  { href: "/assistant/dashboard", label: "Assistant Dashboard" },
  { href: "/assistant/payments", label: "Payments" },
  { href: "/admin/users", label: "Manage Users" },
  { href: "/admin/analytics", label: "Analytics" }
];

export function DashboardShell({
  title,
  description,
  children,
  active
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  active: string;
}) {
  return (
    <Container className="py-8">
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="surface sticky top-24 h-fit p-5">
          <div className="mb-5 rounded-2xl bg-slate-950 p-4 text-white">
            <div className="text-xs uppercase tracking-[0.25em] text-emerald-300">Doctor Hub</div>
            <div className="mt-2 text-2xl font-semibold">{title}</div>
            <p className="mt-2 text-sm text-slate-300">{description}</p>
          </div>
          <nav className="grid gap-1 text-sm">
            {dashboardNav.map((item) => (
              <Link
                key={item.href}
                href={item.href as any}
                className={cn(
                  "rounded-2xl px-3 py-2 transition hover:bg-slate-100",
                  active === item.href && "bg-emerald-50 text-emerald-900"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="space-y-6">{children}</main>
      </div>
    </Container>
  );
}
