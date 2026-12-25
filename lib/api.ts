import { NextResponse } from "next/server";
import { HttpError } from "./http-error";

/** Bungkus handler: HttpError -> JSON {message, errors} sesuai format Laravel. */
export async function apiHandler(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json(
        { message: err.message, ...(err.errors ? { errors: err.errors } : {}) },
        { status: err.status },
      );
    }
    console.error("[api]", err);
    return NextResponse.json({ message: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    return body ?? {};
  } catch {
    return {};
  }
}
