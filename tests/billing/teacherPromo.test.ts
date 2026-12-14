import {describe, expect, it, vi} from "vitest";
import {NextRequest} from "next/server";
import {POST} from "@/app/api/auth/promo/route";
import {finishTeacherSignup} from "@/lib/finishTeacherSignup";
import type {SupabaseClient} from "@supabase/supabase-js";

const request = (code:string) => POST(new Request("https://example.org/api/auth/promo",{
  method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({code})
}));

describe("Teacher signup promo",()=>{
  it("rejects unknown codes without issuing a cookie",async()=>{
    const response = await request("invalid");
    expect(response.status).toBe(422);
    expect(response.headers.has("set-cookie")).toBe(false);
  });
  it("uses the signup attempt only with its original cookie and an authoritative grant",async()=>{
    const code = "free"+"100";
    const response = await request(code);
    const {attempt} = await response.json();
    const cookie = response.cookies.get("signup-"+attempt)!;
    expect(cookie.httpOnly).toBe(true);
    const req = new NextRequest("https://example.org/api/auth/finish?redirectTo=//example.org&attempt="+attempt);
    const rpc = vi.fn().mockResolvedValueOnce({data:false}).mockResolvedValueOnce({data:true});
    const client = {rpc} as unknown as SupabaseClient;
    expect((await finishTeacherSignup(req,client)).headers.get("location")).toBe("/dashboard?promo=unavailable");
    expect(rpc).not.toHaveBeenCalled();
    req.cookies.set(cookie.name,cookie.value);
    expect((await finishTeacherSignup(req,client)).headers.get("location")).toBe("/dashboard?promo=unavailable");
    const result = await finishTeacherSignup(req,client);
    expect(rpc).toHaveBeenCalledWith("redeem_teacher_signup",{p_code:code.toUpperCase()});
    expect(result.headers.get("location")).toBe("/dashboard");
    expect(result.cookies.get(cookie.name)?.maxAge).toBe(0);
  });
});
