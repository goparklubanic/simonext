const STYLE = `
body{background:#fff;}
span{display:block;width:50px;border:1px solid gray;text-align:right;padding-right:5px;}
.box-main{width:100%;margin-top:2px;margin-bottom:3px;}
.box-amnt{text-align:right;border:1px solid gray;padding-right:5px;width:100%;}
tr#ids td{height:300px;max-height:420px!important;overflow-y:auto;overflow-x:hidden;}
`;

/** Port of views/generator_id.blade.php (route "/idgenerator"). Behaviour (jQuery) comes later. */
export default function GeneratorIdView() {
  return (
    <div className="container-fluid">
      <style>{STYLE}</style>
      <div className="row">
        <div className="col">
          <h1>Generator ID</h1>
        </div>
      </div>
      <div className="row mt-3">
        <div className="row">
          <div>
            <label htmlFor="jmtj">Jumlah tujuan: </label>
            <input
              type="number"
              name="jmtj"
              id="jmtj"
              style={{ display: "inline-block", width: 60, border: "1px solid gray" }}
            />
          </div>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>TUJUAN</th>
                <th>SASARAN</th>
                <th>PROGAM</th>
                <th>KEGIATAN</th>
                <th>SUBKEGIATAN</th>
              </tr>
            </thead>
            <tbody>
              <tr id="ids">
                <td id="tj">&nbsp;</td>
                <td id="ss">&nbsp;</td>
                <td id="pg">&nbsp;</td>
                <td id="kg">&nbsp;</td>
                <td id="sk">&nbsp;</td>
              </tr>
              <tr>
                <td>
                  <button className="btn btn-dark" id="setss">
                    SET
                  </button>
                </td>
                <td>
                  <button className="btn btn-dark" id="setpg">
                    SET
                  </button>
                </td>
                <td>
                  <button className="btn btn-dark" id="setkg">
                    SET
                  </button>
                </td>
                <td>
                  <button className="btn btn-dark" id="setsk">
                    SET
                  </button>
                </td>
                <td>
                  <button className="btn btn-dark" id="setid">
                    SET
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="row">
        <div className="col-sm-4 mx-auto" id="result" />
      </div>
      <div style={{ height: 30 }}>&nbsp;</div>
    </div>
  );
}
