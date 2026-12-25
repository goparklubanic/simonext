import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getIndiData } from "@/lib/queries";

/** IndicatorsController::getindiData */
export async function GET(_request: Request, { params }: { params: Promise<{ master_ik: string }> }) {
  return apiHandler(async () => {
    await requireUser();
    const { master_ik } = await params;
    if (!/^\d{2}(-\d{2}){5}$/.test(master_ik)) {
      return NextResponse.json({ message: "Invalid master_ik format" }, { status: 422 });
    }
    return NextResponse.json(await getIndiData(master_ik));
  });
}
