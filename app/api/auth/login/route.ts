import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { setSessionCookie, verifyPassword, type SessionUser } from "@/lib/auth";
import { queryOne } from "@/lib/db";

/** Padanan LoginController::login — POST email+password, set cookie sesi. */
export async function POST(request: Request) {
  return apiHandler(async () => {
    const body = await readJson(request);
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");
    if (!email || !password) {
      return NextResponse.json({ message: "Email dan password wajib diisi." }, { status: 422 });
    }
    const user = await queryOne<SessionUser & { password: string }>(
      "SELECT id, name, email, role, password FROM users WHERE email=$1",
      [email],
    );
    if (!user || !(await verifyPassword(password, user.password))) {
      return NextResponse.json({ message: "Email atau password salah." }, { status: 401 });
    }
    const sessionUser: SessionUser = {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    await setSessionCookie(sessionUser);
    return NextResponse.json({ ok: true, user: sessionUser });
  });
}
