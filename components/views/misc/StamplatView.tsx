const STYLE = `
html,body{height:100%;margin:0;}
body{background:#1a0615;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}
.window{width:100%;max-width:960px;height:min(86vh,640px);display:flex;flex-direction:column;border-radius:10px 10px 6px 6px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.55);}
.titlebar{background:#3c3b37;color:#dfdbd2;font:14px system-ui,sans-serif;padding:8px 14px;display:flex;align-items:center;gap:8px;user-select:none;}
.dot{width:12px;height:12px;border-radius:50%;background:#77767b;}
.dot.close{background:#e95420;}
.title{flex:1;text-align:center;margin-right:44px;}
#stamplat{flex:1;min-height:0;background:#2b0a22;padding:8px 0 8px 12px;}
@media (max-width:520px){body{padding:0;}.window{height:100vh;max-width:none;border-radius:0;}}
`;

interface StamplatViewProps {
  host?: string;
  commands?: unknown[];
}

/** Port of views/stamplat.blade.php (route "/rahasia/stamplat"). xterm behaviour comes later. */
export default function StamplatView({ host = "", commands = [] }: StamplatViewProps) {
  return (
    <div className="window">
      <style>{STYLE}</style>
      <div className="titlebar">
        <span className="dot close" />
        <span className="dot" />
        <span className="dot" />
        <span className="title">guest@{host}: ~</span>
      </div>
      <div
        id="stamplat"
        data-exec-url="/rahasia/stamplat/exec"
        data-host={host}
        data-commands={JSON.stringify(commands)}
      />
    </div>
  );
}
