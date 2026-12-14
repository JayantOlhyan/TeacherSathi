import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { teacherDestination } from "@/lib/teacherAuthDestination";

export const dynamic = "force-dynamic";

function redirect(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const recovery = params.get("flow") === "recovery";
  const failure = recovery ? "/forgot-password?error=callback" : "/login?error=callback";
  if (!code || params.has("error") || !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return redirect(failure);
  try {
    const client = await createClient();
    if (!client) return redirect(failure);
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error || !data.session || !data.user) return redirect(failure);
    return redirect(recovery ? "/reset-password" : teacherDestination(params.get("redirectTo")));
  } catch {
    return redirect(failure);
  }
}
