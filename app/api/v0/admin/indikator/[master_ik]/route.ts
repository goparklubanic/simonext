import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { indicatorDestroy, indicatorSave } from "@/lib/mutations";
import { getIndiData } from "@/lib/queries";

/** IndicatorsController::detail / save / destroy (walidata) */
export async function GET(_request: Request, { params }: { params: Promise<{ master_ik: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_ik } = await params;
    const rows = await getIndiData(master_ik);
    if (rows.length === 0) return NextResponse.json({ status: "error", message: "Indikator tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ status: "success", data: rows[0] });
  });
}

export async function PUT(request: Request, { params }: { params: Promise<{ master_ik: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_ik } = await params;
    return NextResponse.json(await indicatorSave(master_ik, await readJson(request)));
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ master_ik: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_ik } = await params;
    return NextResponse.json(await indicatorDestroy(master_ik));
  });
}
