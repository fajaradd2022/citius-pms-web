// Build APK Android Citius PMS (Capacitor Opsi A, PRD §13.2) lalu salin ke public/download/pms.apk
// (diunduh dari https://<host>/download/pms.apk - layar tawaran install C-M12 & halaman Akun).
//
//   CAP_SERVER_URL=https://pms.fajarsodiq.com PMS_VERSION=1.0.0 PMS_BUILD=1 node scripts/apk-build.mjs [release|debug]
//
// Butuh Android SDK + JDK 17–21 (Gradle 8.14.3 belum mendukung JDK 25; AGP 8.13 belum mendukung Gradle 9.x). JAVA_HOME dipakai bila diisi; bila tidak,
// dicari JBR/Temurin 21 bawaan Android Studio / Gradle di folder user.
// Release ditandatangani dengan android/keystore.properties (lihat android/app/build.gradle); tanpa file itu
// APK release tidak ditandatangani dan tidak bisa dipasang.
import { execSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const variant = process.argv[2] === "debug" ? "debug" : "release";
const root = process.cwd();
const androidDir = path.join(root, "android");

function findJdk() {
  if (process.env.JAVA_HOME && existsSync(path.join(process.env.JAVA_HOME, "bin"))) return process.env.JAVA_HOME;
  const home = os.homedir();
  const candidates = [
    ...["C:/Program Files/Android/Android Studio/jbr"],
    ...[path.join(home, ".jdks"), path.join(home, ".gradle", "jdks")].flatMap((d) =>
      existsSync(d) ? readdirSync(d).map((n) => path.join(d, n)) : [],
    ),
  ];
  // `java -version` menulis ke stderr.
  const versionOf = (jdk) => {
    const r = spawnSync(path.join(jdk, "bin", process.platform === "win32" ? "java.exe" : "java"), ["-version"], { encoding: "utf8" });
    return `${r.stdout ?? ""}${r.stderr ?? ""}`;
  };
  for (const jdk of candidates) {
    const v = /version "(\d+)/.exec(versionOf(jdk))?.[1];
    if (v && Number(v) >= 17 && Number(v) <= 21) return jdk;
  }
  throw new Error("JDK 17–21 tidak ditemukan - isi JAVA_HOME.");
}

const javaHome = findJdk();
console.log(`JDK: ${javaHome}`);
console.log(`Sinkron Capacitor (server: ${process.env.CAP_SERVER_URL ?? "https://pms.fajarsodiq.com"}) …`);
execSync("node scripts/cap-sync.mjs", { stdio: "inherit" });

const host = new URL(process.env.CAP_SERVER_URL ?? "https://pms.fajarsodiq.com").hostname;
const props = [`-PPMS_HOST=${host}`, `-PPMS_VERSION=${process.env.PMS_VERSION ?? "1.0.0"}`, `-PPMS_BUILD=${process.env.PMS_BUILD ?? "1"}`];
const gradlew = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
const task = variant === "release" ? "assembleRelease" : "assembleDebug";
console.log(`Gradle ${task} …`);
execSync(`${gradlew} ${task} ${props.join(" ")} --no-daemon`, { cwd: androidDir, stdio: "inherit", env: { ...process.env, JAVA_HOME: javaHome } });

const outDir = path.join(androidDir, "app", "build", "outputs", "apk", variant);
const apk = readdirSync(outDir).find((f) => f.endsWith(".apk") && !f.includes("unsigned"));
if (!apk) throw new Error(`APK bertanda tangan tidak ditemukan di ${outDir} (cek android/keystore.properties).`);
const target = path.join(root, "public", "download", "pms.apk");
mkdirSync(path.dirname(target), { recursive: true });
copyFileSync(path.join(outDir, apk), target);
console.log(`✓ ${apk} → public/download/pms.apk (${(statSync(target).size / 1024 / 1024).toFixed(1)} MB)`);
