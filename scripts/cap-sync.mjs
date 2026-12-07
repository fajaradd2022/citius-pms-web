// Siapkan halaman lokal aplikasi Android (index & offline) dengan URL server lalu `cap sync android`.
// Pemakaian: CAP_SERVER_URL=https://pms.fajarsodiq.com node scripts/cap-sync.mjs   (default https://pms.fajarsodiq.com)
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const url = (process.env.CAP_SERVER_URL ?? "https://pms.fajarsodiq.com").replace(/\/$/, "");
const dir = path.resolve("capacitor/www");
mkdirSync(dir, { recursive: true });

const page = (title, body) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100dvh; display: flex; align-items: center; justify-content: center; padding: 24px;
         background: #F9FAFB; color: #111827; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { width: 100%; max-width: 360px; text-align: center; }
  .logo { width: 64px; height: 64px; margin: 0 auto 20px; border-radius: 18px; background: #DC2626; display: grid; place-items: center; }
  h1 { margin: 0 0 6px; font-size: 18px; }
  p { margin: 0 0 4px; color: #6B7280; font-size: 14px; }
  .en { font-size: 12px; color: #9CA3AF; margin-bottom: 22px; }
  button { width: 100%; height: 48px; border: 0; border-radius: 10px; background: #DC2626; color: #fff; font: 600 15px system-ui, sans-serif; }
  button:active { background: #B91C1C; }
  .spin { width: 28px; height: 28px; margin: 8px auto 0; border: 3px solid #FEE2E2; border-top-color: #DC2626; border-radius: 50%; animation: r 0.8s linear infinite; }
  @keyframes r { to { transform: rotate(360deg); } }
</style>
</head>
<body><main>
<div class="logo"><svg width="34" height="34" viewBox="0 0 32 32" fill="none"><path d="M8 11.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v2a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-5z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 13v6M18.5 13v6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 2"/></svg></div>
${body}
</main></body>
</html>
`;

// Dipakai bila server.url belum termuat (jarang terlihat) - langsung menuju web app.
writeFileSync(
  path.join(dir, "index.html"),
  page("Citius PMS", `<h1>Citius PMS</h1><div class="spin"></div><script>location.replace(${JSON.stringify(url)});</script>`),
);

// Layar "Tidak ada koneksi" (PRD §13.2) - tidak punya akses plugin Capacitor; coba lagi = muat ulang web app.
writeFileSync(
  path.join(dir, "offline.html"),
  page(
    "Tidak ada koneksi",
    `<h1>Tidak ada koneksi</h1>
<p>Periksa internet HP Anda, lalu coba lagi.</p>
<p class="en">No connection - check your internet and try again.</p>
<button id="retry" type="button">Coba lagi · Retry</button>
<script>
  var target = ${JSON.stringify(url)};
  document.getElementById("retry").onclick = function () { this.textContent = "…"; location.replace(target); };
  window.addEventListener("online", function () { location.replace(target); });
</script>`,
  ),
);

console.log(`capacitor/www siap (server: ${url})`);
if (!process.env.CAP_SKIP_SYNC) execSync("npx cap sync android", { stdio: "inherit", env: { ...process.env, CAP_SERVER_URL: url } });
