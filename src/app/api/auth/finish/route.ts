import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { finishTeacherSignup } from "@/lib/finishTeacherSignup";

export const dynamic = "force-dynamic";
export async function GET(request:NextRequest) {
  return finishTeacherSignup(request, createClient());
}
