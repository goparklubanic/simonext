"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DeskripsiRow } from "@/lib/types";

/**
 * Port of views/renstra/jelajah.blade.php + public/js/ccd_desc.js.
 * Data (semua ccd_descs) dimuat server-side; penjelajahan per level
 * mengikuti filter getTujuan/getSasaran/getProgram/getKegiatan/getSubkegiatan.
 */

interface JelajahViewProps {
  descs: DeskripsiRow[];
}

function seg(masterId: string) {
  return masterId.split("-");
}

function DescRow({
  row,
  buttonLabel,
  hidden,
  onButton,
  trClass,
}: {
  row: DeskripsiRow;
  buttonLabel?: string;
  hidden?: boolean;
  onButton?: (masterId: string) => void;
  trClass?: string;
}) {
  return (
    <tr className={trClass} id={row.master_id} style={hidden ? { display: "none" } : undefined}>
      <td>
        <section className="row">
          <div className="col-sm-2 fw-bold desc-sasaran">SASARAN</div>
          <div className="col-sm-10 desc-nama">{row.deskripsi_1 || "-"}</div>
        </section>
        <section className="row">
          <div className="col-sm-2 fw-bold desc-sasaran">NAMA</div>
          <div className="col-sm-10 desc-nama">{row.deskripsi_2 || "-"}</div>
        </section>
      </td>
      <td width="150px" className="align-middle">
        {buttonLabel && (
          <button type="button" className="btn btn-sm btn-dark" data-id={row.master_id} onClick={() => onButton?.(row.master_id)}>
            {buttonLabel}
          </button>
        )}
      </td>
    </tr>
  );
}

export default function JelajahView({ descs }: JelajahViewProps) {
  const router = useRouter();
  const [selTujuan, setSelTujuan] = useState<string | null>(null);
  const [selSasaran, setSelSasaran] = useState<string | null>(null);
  const [selProgram, setSelProgram] = useState<string | null>(null);
  const [selKegiatan, setSelKegiatan] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string>("");

  const tujuans = useMemo(
    () => descs.filter((d) => d.tj_id !== "00" && d.ss_id === "00" && d.pg_id === "00" && d.kg_id === "00" && d.sk_id === "00"),
    [descs],
  );
  const sasarans = useMemo(() => {
    if (!selTujuan) return [];
    const tj = seg(selTujuan)[0];
    return descs.filter((d) => d.tj_id === tj && d.ss_id !== "00" && d.pg_id === "00" && d.kg_id === "00" && d.sk_id === "00");
  }, [descs, selTujuan]);
  const programs = useMemo(() => {
    if (!selSasaran) return [];
    const [tj, ss] = seg(selSasaran);
    return descs.filter((d) => d.tj_id === tj && d.ss_id === ss && d.pg_id !== "00" && d.kg_id === "00" && d.sk_id === "00");
  }, [descs, selSasaran]);
  const kegiatans = useMemo(() => {
    if (!selProgram) return [];
    const [tj, ss, pg] = seg(selProgram);
    return descs.filter((d) => d.tj_id === tj && d.ss_id === ss && d.pg_id === pg && d.kg_id !== "00" && d.sk_id === "00");
  }, [descs, selProgram]);
  const subkegiatans = useMemo(() => {
    if (!selKegiatan) return [];
    const [tj, ss, pg, kg] = seg(selKegiatan);
    return descs.filter((d) => d.tj_id === tj && d.ss_id === ss && d.pg_id === pg && d.kg_id === kg && d.sk_id !== "00");
  }, [descs, selKegiatan]);

  const section = (title: string, id: string, rows: React.ReactNode) => (
    <div className="row" key={id}>
      <div className="col-md-12 col-xl-10 mx-auto">
        <div className="fw-bold my-0 table-title">{title}</div>
        <table className="table table-sm table-renstra">
          <tbody id={id}>{rows}</tbody>
        </table>
      </div>
    </div>
  );

  return (
    <>
      <div className="row">
        <div className="col text-center my-3">
          <h3>Jelajah Renstra</h3>
        </div>
      </div>

      {section(
        "TUJUAN",
        "tujuans",
        tujuans.map((row) => (
          <DescRow
            key={row.master_id}
            row={row}
            buttonLabel="Sasaran"
            onButton={(id) => { setSelTujuan(id); setSelSasaran(null); setSelProgram(null); setSelKegiatan(null); }}
          />
        )),
      )}
      {section(
        "SASARAN",
        "sasarans",
        sasarans.map((row) => (
          <DescRow
            key={row.master_id}
            row={row}
            trClass="tr-sasaran"
            hidden={selSasaran !== null && row.master_id !== selSasaran}
            buttonLabel="Program"
            onButton={(id) => { setSelSasaran(id); setSelProgram(null); setSelKegiatan(null); }}
          />
        )),
      )}
      {section(
        "PROGRAM",
        "programs",
        programs.map((row) => (
          <DescRow
            key={row.master_id}
            row={row}
            trClass="tr-program"
            hidden={selProgram !== null && row.master_id !== selProgram}
            buttonLabel="Kegiatan"
            onButton={(id) => { setSelProgram(id); setSelKegiatan(null); }}
          />
        )),
      )}
      {section(
        "KEGIATAN",
        "kegiatans",
        kegiatans.map((row) => (
          <DescRow
            key={row.master_id}
            row={row}
            trClass="tr-kegiatan"
            hidden={selKegiatan !== null && row.master_id !== selKegiatan}
            buttonLabel="Sub Kegiatan"
            onButton={(id) => setSelKegiatan(id)}
          />
        )),
      )}
      {section(
        "SUB KEGIATAN",
        "subkegiatans",
        subkegiatans.map((row) => (
          <DescRow
            key={row.master_id}
            row={row}
            buttonLabel="Detail"
            onButton={(id) => { setDetailId(id); router.push(`/renstra/detail/${id}`); }}
          />
        )),
      )}

      <div className="row">
        <div className="col-sm-2 mx-auto">
          <button
            type="button"
            className="btn btn-dark"
            id="detil"
            onClick={() => { if (detailId) router.push(`/renstra/detail/${detailId}`); }}
          >
            Detil Informasi
          </button>
        </div>
      </div>
    </>
  );
}
