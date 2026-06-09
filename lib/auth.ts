import type { SupabaseClient } from "@supabase/supabase-js";
import { ROLE_HOME } from "@/lib/constants";

export type UserContext = {
  id: string;
  email: string;
  role: string;
};

export async function getCurrentUserContext(client: SupabaseClient) {
  const {
    data: { user }
  } = await client.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await client
    .from("users")
    .select("id,email,role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      id: user.id,
      email: user.email ?? "",
      role: "patient"
    } satisfies UserContext;
  }

  return profile as UserContext;
}

export function redirectForRole(role: string) {
  return ROLE_HOME[role] ?? "/patient/dashboard";
}
