import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { skMax } from "@/lib/queries";

/** DescController::skmax (walidata) — nomor SK berikutnya. */
export async function GET(_request: Request, { params }: { params: Promise<{ master_id: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_id } = await params;
    const next = await skMax(master_id);
    return NextResponse.json({ status: "success", data: [{ sk_id: next }] });
  });
}
