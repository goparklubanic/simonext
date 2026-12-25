import Link from "next/link";

interface DashboardViewProps {
  /** Blade shows the "Renstra Lengkap" button only when authenticated. */
  isAuthenticated?: boolean;
}

/** Port of views/dashboard.blade.php (route "/"; also what /login renders). */
export default function DashboardView({ isAuthenticated = false }: DashboardViewProps) {
  return (
    <>
      <div className="row">
        <div className="col mt-3">
          <div className="logo-box">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/imgs/SimonevLogo-option2.png" alt="Simonev" />
          </div>
          <div className="logo-caption text-center">
            <h3>Pantauan Kinerja dan Anggaran</h3>
            <p>Dinas Pendidikan Kepemudaan dan Olahraga Kabupaten Banjarnegara</p>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-sm-8 mx-auto mt-3">
          <section className="top-3 mb-5">
            <h3>VISI</h3>
            <p>Mewujudkan Banjarnegara yang Maju dan Sejahtera</p>
          </section>
          <section className="top-3 mb-5">
            <h3>TUJUAN</h3>
            <p>Terwujudnya Banjarnegara Maju dan Sejahtera</p>
          </section>
          <section className="top-3 mb-5">
            <h3>MISI</h3>
            <section className="misi">
              <p>1. Meningkatkan Kualitas dan Akses Pendidikan, Kesehatan, dan Kesejahteraan Sosial</p>
              <section className="sasaran">
                <h5>Sasaran:</h5>
                <p>Meningkatnya kualitas hidup masyarakat</p>
                <section className="target-opd">
                  <h5 className="fw-medium">Tujuan OPD:</h5>
                  <p>
                    Meningkatkan Derajat Pendidikan Dasar, Menengah dan Non Formal mencakup pelayanan
                    Kepemudaan dan Olahraga
                  </p>
                  <section className="sasaran-opd">
                    <h5 className="fw-medium">Sasaran OPD:</h5>
                    <p>✓ Meningkatnya mutu dan akses layanan Pendidikan dasar, menengah dan non formal</p>
                    <p>✓ Meningkatnya peran pemuda dalam organisasi</p>
                  </section>
                </section>
              </section>
            </section>
            <section className="misi">
              <p>2. Mewujudkan Pemerintahan yang Baik dan Transparan</p>
              <section className="sasaran">
                <h5>Sasaran:</h5>
                <p>Meningkatnya tata kelola pemeringahan yang transparan, akuntabel, dan partisipatif</p>
                <section className="tujuan-opd">
                  <h5 className="fw-medium">Tujuan OPD:</h5>
                  <p>Meningkatnya tata kelola pemeringahan yang transparan, akuntabel, dan partisipatif</p>
                  <section className="sasaran-opd">
                    <h5 className="fw-medium">Sasaran OPD:</h5>
                    <p>✓ Meningkatnya pelayanan publik dan akuntabilitas kinerja perangkat</p>
                  </section>
                </section>
              </section>
            </section>
          </section>
        </div>
      </div>
      {isAuthenticated && (
        <div className="row">
          <div className="col-sm-8 mx-auto mb-3 text-center">
            <Link href="/renstra/jelajah" className="btn btn-primary px-3">
              Renstra Lengkap
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
