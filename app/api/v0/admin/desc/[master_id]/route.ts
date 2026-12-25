import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { descDestroy, descSave } from "@/lib/mutations";

/** DescController::save / destroy (walidata) */
export async function PUT(request: Request, { params }: { params: Promise<{ master_id: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_id } = await params;
    return NextResponse.json(await descSave(master_id, await readJson(request)));
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ master_id: string }> }) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const { master_id } = await params;
    return NextResponse.json(await descDestroy(master_id));
  });
}
