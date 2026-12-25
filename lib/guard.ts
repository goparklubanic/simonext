import { forbidden, redirect } from "next/navigation";
import { getCurrentUser, type SessionUser } from "./auth";

/** Guard halaman (Server Component): belum login -> /login, seperti middleware auth Laravel. */
export async function requirePageUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Guard role halaman: salah role -> 403 (padanan abort(403) middleware Laravel). */
export async function requirePageRole(...roles: string[]): Promise<SessionUser> {
  const user = await requirePageUser();
  if (roles.length > 0 && !roles.includes(user.role ?? "")) forbidden();
  return user;
}
