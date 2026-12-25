import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

/** Padanan LoginController::logout. */
export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
