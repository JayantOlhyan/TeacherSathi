import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new NextResponse(null, {status:415});
  const input = await request.json().catch(() => null);
  const code = typeof input?.code === "string" ? input.code.trim().toUpperCase() : "";
  if (code.length > 64 || createHash("sha256").update(code).digest("hex") !==
      "f1da05b88ed4a2d6e9d5b1e1a05fb812ace0c8baef505804724afe8811561bfc")
    return new NextResponse(null, {status:422});
  const attempt = randomUUID();
  const response = NextResponse.json({attempt}, {headers:{"Cache-Control":"no-store"}});
  response.cookies.set("signup-"+attempt, code, {
    httpOnly:true, secure:process.env.NODE_ENV === "production", sameSite:"lax",
    path:"/api/auth", maxAge:86400,
  });
  return response;
}
