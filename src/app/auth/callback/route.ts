import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const nextPath = request.nextUrl.searchParams.get("next");
  const destination =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dasbor";
  const code = request.nextUrl.searchParams.get("code");
  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(new URL("/masuk?error=callback", request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/masuk?error=callback", request.url));
  }
  return NextResponse.redirect(new URL(destination, request.url));
}
