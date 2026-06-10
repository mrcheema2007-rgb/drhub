import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { PUBLIC_ROUTES, ROLE_HOME } from "@/lib/constants";
import { isRole } from "@/lib/roles";

const protectedPrefixes = ["/patient", "/doctor", "/assistant", "/admin"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PUBLIC_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    return NextResponse.next();
  }

  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  if (!isProtected) {
    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers
    }
  });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: Parameters<typeof response.cookies.set>[2];
        }>
      ) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role;

  if (!role || !isRole(role)) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  const expectedPrefix = `/${role === "super_admin" ? "admin" : role}`;
  if (pathname.startsWith(expectedPrefix)) {
    return response;
  }

  if (pathname.startsWith("/admin") && (role === "admin" || role === "super_admin")) {
    return response;
  }

  if (pathname.startsWith("/doctor") && role === "doctor") {
    return response;
  }

  if (pathname.startsWith("/assistant") && role === "assistant") {
    return response;
  }

  if (pathname.startsWith("/patient") && role === "patient") {
    return response;
  }

  const home = new URL(ROLE_HOME[role] ?? "/login", request.url);
  return NextResponse.redirect(home);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
