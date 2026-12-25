import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { listKegiatan } from "@/lib/queries";

/** DescController::lstsk (walidata) */
export async function GET() {
  return apiHandler(async () => {
    await requireRole("walidata");
    return NextResponse.json({ status: "success", data: await listKegiatan() });
  });
}
