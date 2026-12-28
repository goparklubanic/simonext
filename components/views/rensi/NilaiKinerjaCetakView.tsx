import BackLink from "@/components/BackLink";

interface NilaiKinerjaCetakViewProps {
  kategori: string;
  tahun: string;
  triwulan: string;
}

/** Route "/rensi/nilai-kinerja/cetak" — halaman unduhan: tombol Unduh CSV/XLSX + Kembali (tanpa judul/tabel). */
export default function NilaiKinerjaCetakView({ kategori, tahun, triwulan }: NilaiKinerjaCetakViewProps) {
  const exportHref = (format: string) =>
    `/api/v0/ukin/nilai-kinerja/export?${new URLSearchParams({ kategori, tahun, triwulan, format })}`;

  return (
    <div className="row mt-2 ff-dosis">
      <div className="col-sm-12 mx-auto">
        <section className="bg-white rounded-3 p-3 mb-2">
          <div className="d-flex flex-wrap gap-2">
            <a id="btn-unduh-csv" className="btn btn-primary" href={exportHref("csv")}>
              <i className="bi bi-download" /> Unduh CSV
            </a>
            <a id="btn-unduh-xlsx" className="btn btn-success" href={exportHref("xlsx")}>
              <i className="bi bi-download" /> Unduh XLSX
            </a>
            <BackLink className="btn btn-outline-secondary">
              <i className="bi bi-arrow-left" /> Kembali
            </BackLink>
          </div>
        </section>
      </div>
    </div>
  );
}
