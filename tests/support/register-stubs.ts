/**
 * Pengganti modul khusus runtime Next.js agar Route Handler & modul `server-only` bisa dipanggil
 * langsung dari tes (tanpa server Next):
 *  - `server-only`        → modul kosong (versi kondisi `react-server`),
 *  - `next-intl/server`   → getLocale/getTranslations dari katalog `messages/` (tests/support/next-intl-server.ts),
 *  - `@/server/dal`       → sesi tes: viewer diatur lewat `setTestViewer()` (tests/support/dal.ts).
 * Wajib diimpor PALING AWAL di file tes, sebelum modul aplikasi dimuat.
 */
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const support = (f: string) => pathToFileURL(path.join(process.cwd(), "tests", "support", f)).href;
const serverOnly = pathToFileURL(path.join(process.cwd(), "node_modules", "server-only", "empty.js")).href;

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: serverOnly, shortCircuit: true };
    const parent = (context.parentURL ?? "").replace(/\\/g, "/");
    const fromApp = !parent.includes("/node_modules/") && !parent.includes("/tests/support/");
    if (specifier === "next-intl/server" && fromApp) return { url: support("next-intl-server.ts"), shortCircuit: true };
    const r = next(specifier, context);
    if (fromApp && r.url.replace(/\\/g, "/").endsWith("/src/server/dal.ts")) return { ...r, url: support("dal.ts") };
    return r;
  },
});
