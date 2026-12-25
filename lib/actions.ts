"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "./auth";
import { HttpError, userCreate, userDelete, userUpdate } from "./mutations";

/** Server Actions untuk Manajemen User (padanan ResumanController store/update/destroy). */

function firstError(err: unknown): string {
  if (err instanceof HttpError) {
    if (err.errors) return Object.values(err.errors).flat()[0] ?? err.message;
    return err.message;
  }
  return "Terjadi kesalahan. Coba lagi.";
}

function backWithError(path: string, formData: FormData, message: string): never {
  const qs = new URLSearchParams({
    error: message,
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
  });
  redirect(`${path}?${qs}`);
}

export async function createUserAction(formData: FormData): Promise<void> {
  await requireRole("walidata");
  try {
    await userCreate(Object.fromEntries(formData.entries()));
  } catch (err) {
    backWithError("/rahasia/resuman/create", formData, firstError(err));
  }
  revalidatePath("/rahasia/resuman");
  redirect("/rahasia/resuman?success=User berhasil ditambahkan.");
}

export async function updateUserAction(id: number, formData: FormData): Promise<void> {
  await requireRole("walidata");
  try {
    await userUpdate(id, Object.fromEntries(formData.entries()));
  } catch (err) {
    backWithError(`/rahasia/resuman/${id}/edit`, formData, firstError(err));
  }
  revalidatePath("/rahasia/resuman");
  revalidatePath(`/rahasia/resuman/${id}`);
  redirect(`/rahasia/resuman/${id}?success=Data user berhasil diperbarui.`);
}

export async function deleteUserAction(id: number): Promise<void> {
  const current = await requireRole("walidata");
  try {
    await userDelete(id, current.id);
  } catch (err) {
    redirect(`/rahasia/resuman?error=${encodeURIComponent(firstError(err))}`);
  }
  revalidatePath("/rahasia/resuman");
  redirect("/rahasia/resuman?success=User berhasil dihapus.");
}
