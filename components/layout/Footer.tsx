/** Port of layouts/footer.blade.php */
export default function Footer() {
  return (
    <footer className="footer fixed-bottom text-white py-3" style={{ backgroundColor: "#120079" }}>
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-6 text-center text-md-start">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} Simonev.{" "}
              <small>Dindikpora Kabupaten Banjarnegara.</small>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
