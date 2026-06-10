import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { passwordResetSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = passwordResetSchema.safeParse({
    password: formData.get("password")
  });

  if (!parsed.success) {
    const url = new URL("/reset-password", request.url);
    url.searchParams.set("error", parsed.error.issues[0]?.message ?? "Invalid password.");
    return NextResponse.redirect(url);
  }

  const supabase = createSupabaseServerClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return NextResponse.redirect(new URL("/login?error=Session expired. Please request a new reset link.", request.url));
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password
  });

  if (error) {
    const url = new URL("/reset-password", request.url);
    url.searchParams.set("error", error.message);
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL("/login?reset=1", request.url));
}
