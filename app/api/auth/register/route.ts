import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validators";
import { createPatientProfileAfterRegister } from "@/lib/mutations";
import { redirectForRole } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name")
  });

  if (!parsed.success) {
    const loginUrl = new URL("/register", request.url);
    loginUrl.searchParams.set("error", parsed.error.issues[0]?.message ?? "Invalid input.");
    return NextResponse.redirect(loginUrl);
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        role: "patient",
        name: parsed.data.name
      }
    }
  });

  if (error || !data.user) {
    const url = new URL("/register", request.url);
    url.searchParams.set("error", error?.message ?? "Unable to register.");
    return NextResponse.redirect(url);
  }

  await createPatientProfileAfterRegister(data.user.id, parsed.data.name);

  const destination = data.session ? redirectForRole("patient") : "/login";
  const redirectUrl = new URL(destination, request.url);
  redirectUrl.searchParams.set("registered", "1");
  return NextResponse.redirect(redirectUrl);
}
