import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { teacherDestination } from "./teacherAuthDestination";

export async function finishTeacherSignup(request:NextRequest, client:SupabaseClient) {
  const params = request.nextUrl.searchParams;
  const destination = teacherDestination(params.get("redirectTo"));
  const attempt = params.get("attempt");
  const name = "signup-"+attempt;
  const headers = {"Cache-Control":"private, no-store", "Referrer-Policy":"no-referrer"};
  const redirect = (Location:string) => new NextResponse(null,{status:303,headers:{...headers,Location}});
  if (!attempt) return redirect(destination);
  const code = /^[a-f0-9-]{36}$/.test(attempt) && request.cookies.get(name)?.value;
  if (!code) return redirect("/dashboard?promo=unavailable");
  try {
    const {data,error} = await client.rpc("redeem_teacher_signup",{p_code:code});
    if (error) throw error;
    const result = redirect(data === true ? destination : "/dashboard?promo=unavailable");
    result.cookies.set(name,"",{maxAge:0,path:"/api/auth",httpOnly:true});
    return result;
  } catch {
    return redirect("/dashboard?promo=unavailable");
  }
}
