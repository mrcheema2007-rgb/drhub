import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { emailSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = emailSchema.safeParse(formData.get("email"));

  if (!parsed.success) {
    const url = new URL("/forgot-password", request.url);
    url.searchParams.set("error", "Enter a valid email address.");
    return NextResponse.redirect(url);
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${request.nextUrl.origin}/reset-password`
  });

  if (error) {
    const url = new URL("/forgot-password", request.url);
    url.searchParams.set("error", error.message);
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL("/forgot-password?sent=1", request.url));
}
