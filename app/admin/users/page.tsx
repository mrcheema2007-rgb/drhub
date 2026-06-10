import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getAdminUsers } from "@/lib/data";
import { updateRoleAction } from "@/app/actions";

// export default async function AdminUsersPage({
type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function AdminUsersPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const users = await getAdminUsers();

  return (
    <DashboardShell
      title="Admin"
      description="Manage system users and roles."
      active="/admin/users"
    >
      <SectionHeading
        eyebrow="Users"
        title="Approve and assign staff roles"
        description="Only admins and super admins can make role changes."
      />

      {params?.error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {params.error}
        </div>
      ) : null}
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Update a role</h3>
        <form action={updateRoleAction} className="mt-5 grid gap-4 md:grid-cols-2">
          <input className="input" name="userId" placeholder="User UUID" />
          <select className="input" name="role" defaultValue="patient">
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="assistant">Assistant</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <button className="button-primary md:col-span-2" type="submit">
            Save role
          </button>
        </form>
      </div>
      <div className="surface p-6">
        <h3 className="text-2xl font-semibold">Recent users</h3>
        <div className="mt-4 grid gap-3">
          {users.map((user) => (
            <div key={user.id} className="surface-muted p-4 text-sm">
              <div className="font-semibold text-slate-950">{user.email}</div>
              <div className="mt-1 text-slate-600">
                Role: {user.role} | Created: {new Date(user.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
