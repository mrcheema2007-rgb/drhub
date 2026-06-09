import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authSchema } from "@/lib/validators";
import { redirectForRole } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", parsed.error.issues[0]?.message ?? "Invalid input.");
    return NextResponse.redirect(url);
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", error.message);
    return NextResponse.redirect(url);
  }

  const { data: profile } = await supabase.from("users").select("role").eq("id", data.user.id).single();
  const role = profile?.role ?? "patient";
  return NextResponse.redirect(new URL(redirectForRole(role), request.url));
}
