# 05 · Autentikasi & RBAC

Bagaimana user login, bagaimana sesi diverifikasi, dan bagaimana izin per role × fitur ditegakkan di server serta dipakai UI untuk menyembunyikan menu/tombol.
Acuan bisnis: PRD §5.1 (Role & Hak Akses), §11.6 (Login & Sesi), §11.7 tab API, §15 (Keamanan).

## Peta berkas

| Berkas | Peran |
|---|---|
| [`src/server/auth.ts`](../src/server/auth.ts) | Konfigurasi Better Auth (username login, sesi 90 hari, cookie `pms`, hook login) |
| [`src/app/api/auth/[...all]/route.ts`](<../src/app/api/auth/[...all]/route.ts>) | Endpoint Better Auth (`toNextJsHandler(auth)`) |
| [`src/proxy.ts`](../src/proxy.ts) | Proxy Next 16 (pengganti middleware) — cek **optimistis** ada/tidaknya cookie sesi |
| [`src/server/dal.ts`](../src/server/dal.ts) | Data Access Layer: `getViewer`, `requireViewerPage`, `requireViewer`, `requireAccess` |
| [`src/server/access.ts`](../src/server/access.ts) | Tipe `Viewer`, `loadViewer`, `can`, `scopeOf`, `requirePermission`, `isCustomer`, `actorOf` |
| [`src/server/screen.ts`](../src/server/screen.ts) | Penjaga layar `requireScreen(code)`, `homeFor`, `sessionOf` |
| [`src/lib/rbac.ts`](../src/lib/rbac.ts) | Daftar fitur & izin, matriks default, guardrail customer, Super Admin lock (aman diimpor client) |
| [`src/server/services/admin.ts`](../src/server/services/admin.ts) | Manajemen user & role (matriks izin) |
| [`src/server/services/account.ts`](../src/server/services/account.ts) | Halaman Akun: ubah password, sesi, bahasa |
| [`src/server/api-v1.ts`](../src/server/api-v1.ts), [`src/server/services/integrations.ts`](../src/server/services/integrations.ts) | Autentikasi API key untuk `/api/v1` |

Alur request ringkas:

```mermaid
sequenceDiagram
    participant B as Browser / APK
    participant P as proxy.ts
    participant S as Page / Server Action / Route Handler
    participant D as dal.ts + access.ts
    participant DB as PostgreSQL
    B->>P: request + cookie pms.session_token
    alt rute publik / ada cookie
        P->>S: lanjut
    else tidak ada cookie
        P-->>B: 302 /login?next=… (API: 401 JSON)
    end
    S->>D: requireScreen() / requireViewer()
    D->>DB: auth.api.getSession() + loadViewer(userId)
    DB-->>D: user + role + matriks izin
    D-->>S: Viewer (atau redirect / 401)
    S->>D: requirePermission(v, feature, perm) di service
```

---

## 1. Better Auth (`src/server/auth.ts`)

```ts
export const auth = betterAuth({
  appName: "Citius PMS",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.users, session: schema.sessions, account: schema.accounts, verification: schema.verifications },
  }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  user: { additionalFields: {
    orgId: { type: "number", required: true, input: false },
    roleId: { type: "number", required: true, input: false },
  } },
  session: { expiresIn: 90 * DAY, updateAge: DAY, cookieCache: { enabled: true, maxAge: 5 * 60 } },
  advanced: {
    cookiePrefix: "pms",
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
  },
  rateLimit: { enabled: true, window: 60, max: 100, customRules: { "/sign-in/username": { window: 60, max: 10 } } },
  databaseHooks: { session: { create: { before, after } } },
  plugins: [username({ minUsernameLength: 3, maxUsernameLength: 32 }), nextCookies()],
});
```

| Aspek | Implementasi | PRD |
|---|---|---|
| Login | Plugin `username` (3–32 karakter). Email wajib di Better Auth → diisi alamat sintetis `<username>@pms.local` oleh `createUser()` | §11.6 |
| Sign-up publik | Dimatikan (`disableSignUp: true`). Akun hanya dibuat lewat Master Data → User (`createUser`, izin `md_users.create`) | §11.6 |
| Password | Min. 8 karakter; di-hash `hashPassword` dari `better-auth/crypto` dan disimpan di `accounts.password` (provider `credential`) | — |
| Sesi | 90 hari; diperpanjang bila sudah > 1 hari sejak update terakhir (`updateAge`) → sesi **bergulir** | §11.6 |
| Cookie cache | Data sesi di-cache di cookie 5 menit (mengurangi query sesi) | — |
| Cookie | Prefix `pms` (mis. `pms.session_token`), `httpOnly`, `SameSite=Lax`, `Secure` hanya di produksi | §11.6 |
| Rate limit | 100 req/menit umum; `/sign-in/username` maks. 10/menit | §11.6, §15 |
| `orgId`, `roleId` | Dikenalkan sebagai `additionalFields` dengan `input: false` — tidak bisa diisi dari request | — |
| `nextCookies()` | **Harus plugin terakhir** agar `Set-Cookie` dari Server Action ikut terkirim | — |

### Hook sesi

```ts
before: async (session) => {
  const [u] = await db.select({ isActive: schema.users.isActive }).from(schema.users).where(eq(schema.users.id, session.userId));
  if (!u?.isActive) return false;   // user nonaktif tidak bisa login
},
after: async (session) => {
  // ... ambil nama & role
  await audit(db, { userId: session.userId, name, roleName, ip: session.ipAddress, userAgent: session.userAgent },
    { module: "Auth", entity: "session", entityId: session.id, action: "login" });
},
```

Setiap login tercatat di Audit Log dengan aksi `login` (PRD §11.8).

### Login & logout (`src/app/actions/admin.ts`)

- `loginAction(prev, form)` memanggil `auth.api.signInUsername({ body: { username, password, rememberMe: true }, headers })`. Username di-`trim().toLowerCase()`. Error dikembalikan sebagai kunci (`empty`, `invalid`, `tooMany`, `invalidOrInactive`) yang diterjemahkan di client (namespace `auth.errors`, lihat [10-i18n.md](10-i18n.md)).
- Setelah sukses: cookie bahasa di-set dari `users.language`, lalu `redirect` ke `next` (hanya path relatif `/…`, bukan `//…`) atau beranda dari `homeFor()`.
- `logoutAction()` → `auth.api.signOut()` lalu `redirect("/login")`.

### Pencabutan sesi

| Aksi | Fungsi | Efek |
|---|---|---|
| User mencabut 1 sesinya | `revokeSessionAction(sessionId)` → `revokeUserSessions(v, v.id, sessionId)` | Hapus baris `sessions` + audit (`Auth`/`session`/`delete`) |
| Admin cabut semua sesi user | `revokeUserSessionsAction(userId)` (butuh `md_users.update`) | Hapus semua sesi user |
| Nonaktifkan user | `updateUser(..., { isActive: false })` | Semua sesi dihapus; `loadViewer()` juga menolak user nonaktif |
| Reset password | `resetPassword()` | Password baru + semua sesi dihapus |

> Karena `cookieCache` aktif 5 menit, sesi yang barisnya sudah dihapus bisa masih terbaca dari cookie cache sampai cache kedaluwarsa. User **nonaktif** tetap langsung tertolak, karena `loadViewer()` mengecek `users.is_active` di setiap request.

---

## 2. Proxy: cek optimistis (`src/proxy.ts`)

Di Next 16, `middleware` berganti nama menjadi **Proxy** (`node_modules/next/dist/docs/app/getting-started/proxy.md`). Proxy di sini **hanya** memeriksa ada/tidaknya cookie sesi; verifikasi sesungguhnya ada di DAL.

```ts
const PUBLIC = [/^\/login/, /^\/api\/auth\//, /^\/api\/v1\//, /^\/api\/docs/, /^\/download\//, /^\/\.well-known\//, /^\/c-m12/, /^\/c-m13/];

export default function proxy(req: NextRequest) {
  if (PUBLIC.some((r) => r.test(pathname))) return NextResponse.next();
  // Link WA di browser Android (bukan APK) → tawaran install dulu (PRD §10.5)
  if (/^\/t\//.test(pathname) && /Android/i.test(ua) && !ua.includes("CitiusPMS-App") && !req.cookies.get("pms-browser-ok")) { /* redirect /c-m12?next=… */ }
  if (getSessionCookie(req, { cookiePrefix: "pms" })) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  // selain itu → /login?next=<path>
}
```

| Rute | Perlakuan |
|---|---|
| `/login`, `/api/auth/*`, `/download/*`, `/.well-known/*`, `/c-m12` (tawaran install APK), `/c-m13` (tanpa koneksi) | Publik |
| `/api/v1/*`, `/api/docs` | Publik di proxy; `/api/v1` diautentikasi **API key** di Route Handler (§7) |
| `/t/*` dari browser Android (bukan APK) | Ke `/c-m12?next=…` dulu kecuali cookie `pms-browser-ok` ada |
| `/api/*` lain tanpa cookie | `401` JSON |
| Halaman lain tanpa cookie | Redirect ke `/login?next=…` |

`config.matcher` melewati `_next/static`, `_next/image`, `favicon.ico`, `icon.svg`, dan file berekstensi png/jpg/jpeg/svg/webp/ico/apk/json/txt.

> Jangan menambah logika otorisasi di proxy. Pola ini mengikuti `node_modules/next/dist/docs/app/guides/data-security.md`: verifikasi dekat dengan data.

---

## 3. Data Access Layer (`src/server/dal.ts`)

```ts
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });
  if (!session) return null;
  const viewer = await loadViewer(session.user.id);
  if (!viewer) return null;
  viewer.ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  viewer.userAgent = h.get("user-agent");
  return viewer;
});
```

| Fungsi | Dipakai di | Jika belum login |
|---|---|---|
| `getViewer()` | Dasar semua fungsi lain; di-`cache()` React → sekali per render | `null` |
| `requireViewerPage(next?)` | Halaman (mis. short link `(links)`) | `redirect("/login?next=…")` |
| `requireViewer()` | Server Action & Route Handler | lempar `UnauthorizedError` (401) |
| `requireAccess(feature, perm = "view")` | Pintasan `requireViewer` + `requirePermission` | 401 / 403 |

`cache()` hanya men-dedupe dalam satu render; di Server Action/Route Handler pengecekan dijalankan ulang setiap panggilan. IP & user-agent dari header ikut dibawa `Viewer` agar tercatat di Audit Log dan jejak keputusan ruang lingkup CR (`scope_decisions`).

---

## 4. `Viewer` & penegakan izin (`src/server/access.ts`)

```ts
export type Viewer = {
  id: string; name: string; username: string | null; jobTitle: string;
  orgId: number; orgName: string; orgType: "customer" | "vendor";
  roleId: number; roleKey: SystemRoleKey | null; roleName: string;
  level: "L1" | "L2" | "L3" | "L4" | null; language: "id" | "en"; waNumber: string | null;
  isSuperAdmin: boolean;
  perms: Record<FeatureKey, PermissionRow>;
  ip?: string | null; userAgent?: string | null;
};
```

- `loadViewer(userId, tx?)` men-join `users` + `roles` + `organizations`, menolak user nonaktif (`null`), lalu memuat matriks lewat `loadRoleMatrix()`. `isSuperAdmin = roles.is_locked`. Fungsi ini tidak bergantung Next.js, sehingga dipakai juga oleh worker (`dailyDigest`) dan seed.
- `loadRoleMatrix(roleId, orgType, locked)`:
  - role terkunci → `fullRow(f)` untuk semua fitur;
  - baris `role_permissions` tidak ada → semua `false`;
  - selalu melewati `sanitizeRow()` (guardrail, §5.3).

| Helper | Arti |
|---|---|
| `can(v, feature, perm)` | `false` bila izin tidak *applicable* untuk fitur itu; selain itu `v.perms[feature][perm] === true` |
| `scopeOf(v, feature)` | `all` / `org` / `own` (default `own` bila fitur tak ada) |
| `requirePermission(v, feature, perm, message?)` | Lempar `ForbiddenError` (403) bila `!can(...)` — **dipanggil di service**, bukan hanya di UI |
| `isCustomer(v)` / `isTeam(v)` | `orgType === "customer"` / `"vendor"` |
| `actorOf(v)` | Ubah `Viewer` → `Actor` untuk `audit()` |
| `visibleFeatures(v)` | Fitur dengan izin Lihat — dikirim ke client untuk sidebar / bottom nav / menu ⋮ |

### Cakupan data (scope)

Contoh penerapan untuk tiket (`canSeeTicket` di `tickets.ts`):

```ts
export function canSeeTicket(v: Viewer, t: Pick<TicketRow, "orgId" | "reporterId" | "assigneeId">): boolean {
  if (!can(v, "tickets", "view")) return false;
  const scope = scopeOf(v, "tickets");
  if (isCustomer(v) && t.orgId !== v.orgId) return false;
  if (scope === "own") return t.reporterId === v.id || t.assigneeId === v.id;
  if (scope === "org") return t.orgId === v.orgId || !isCustomer(v);
  return true;
}
```

Tiket yang tidak boleh dilihat dilaporkan sebagai **404** (`NotFoundError`), bukan 403, agar keberadaannya tidak bocor. Scope `own` juga dipakai Board (`assertCardScope`: L3 hanya mengubah kartu yang ia di-assign atau buat).

Selain matriks, service juga menegakkan **aturan pihak** yang tidak bisa diubah lewat matriks, mis. `requireTeam(v)` di aksi L1–L4, `decideScope` hanya customer yang merupakan PIC tiket atau Approver organisasi tiket (`mayDecideScope`), penyusunan/edit/mandays ruang lingkup hanya tim, `uatAccept/uatReject` hanya customer, komentar internal (`internal: true`) ditolak untuk customer.

---

## 5. Model izin (`src/lib/rbac.ts`)

### 5.1 Izin & fitur

Izin: `view`, `create`, `update`, `delete`, `approve`, `export` (label UI: Lihat, Buat, Ubah, Hapus, Setujui, Export).

| `FeatureKey` | Label | Grup | Izin yang berlaku (`applicable`) | Arti khusus |
|---|---|---|---|---|
| `dashboard` | Dashboard | Operasional | view, export | |
| `tickets` | Tiket / Inbox | Operasional | view, create, update, delete, export | |
| `ticket_import` | Import Tiket | Operasional | view, create, delete | |
| `classification` | Klasifikasi & Analisis | Operasional | view, update, approve | approve = tetapkan klasifikasi final |
| `board` | Board Kanban | Operasional | view, create, update, delete | |
| `my_tasks` | Tugas Saya | Operasional | view, update | |
| `scope` | Ruang Lingkup CR (di tiket) | Dokumen & Kredit | view, create, update, approve, export | create = susun & ajukan ruang lingkup; update = edit ruang lingkup · isi mandays & jadwal; approve = setujui / minta revisi / batalkan persetujuan (customer) · putuskan sengketa (L4). Menggantikan fitur `mou` (migrasi `0003` memindahkan baris `role_permissions`) |
| `credit` | Kredit Mandays | Dokumen & Kredit | view, create, export | create = top-up manual |
| `release` | Release | Dokumen & Kredit | view, create, update, delete, approve, export | approve = Publish Rilis |
| `reports` | Laporan | Dokumen & Kredit | view, export | |
| `md_users` | Master Data – User | Administrasi | view, create, update, delete, export | |
| `md_modules` | Master Data – Modul/Template WA | Administrasi | view, create, update, delete | |
| `roles` | Role & Hak Akses | Administrasi | view, create, update, delete | |
| `settings` | Pengaturan | Administrasi | view, update | |
| `audit_log` | Audit Log | Administrasi | view, export | |

Izin di luar `applicable` ditampilkan "—" di matriks dan **selalu** `false` (`sanitizeRow`, `can`).

### 5.2 Matriks default role bawaan

Kode `row("LBU", "org")`: L=view, B=create, U=update, H=delete, S=approve, E=export; scope default `all`.

| Fitur | PIC (`pic`) | Approver (`approver`) | L1 | L2 | L3 | L4 | Super Admin |
|---|---|---|---|---|---|---|---|
| dashboard | L (org) | L (org) | L E | L E | L | L E | semua |
| tickets | L B U (org) | L B U (org) | L B U E | L B U E | L | **L H E** | semua |
| ticket_import | L B (org) | L B (org) | L B | L B | — | — | semua |
| classification | — | — | L U | L U S | L U | L S | semua |
| board | — | — | L | L B U H | L B U (own) | L | semua |
| my_tasks | — | — | L U (own) | L U (own) | L U (own) | — | semua |
| scope | L S (org) | L S (org) | L | L B U E | L U | L S | semua |
| credit | — | L E (org) | L | L E | — | L E | semua |
| release | L E (org) | L E (org) | L | L B U S E | L | L | semua |
| reports | — | L E (org) | L E | L E | — | L E | semua |
| md_users | — | — | — | L | — | L | semua |
| md_modules, roles, settings, audit_log | — | — | — | — | — | — | semua |

Hapus tiket (`tickets.delete`) diberikan ke L4 karena PRD §12.6 kolom Aksi ("Hapus khusus Super Admin / L4") — tabel ringkas PRD §5.1 menulis L4 = "L E".

`defaultMatrix(key)` membangun matriks lengkap; `ensureSystemRoles(tx)` (`admin.ts`) menulis 7 role bawaan + matriks default bila belum ada (dipanggil seed).

### 5.3 Guardrail: customer & Super Admin

```ts
/** role customer tidak pernah bisa memakai fitur ini walaupun dicentang, dan cakupan datanya maksimal "Organisasi sendiri". */
export const CUSTOMER_FORBIDDEN: FeatureKey[] = ["classification", "board", "my_tasks", "md_users", "md_modules", "roles", "settings", "audit_log"];
/** Menu Role & Hak Akses hanya untuk Super Admin (PRD §5.1). */
export const SUPER_ADMIN_ONLY: FeatureKey[] = ["roles"];

export function sanitizeRow(feature, r, orgType) {
  const out = { ...r };
  for (const p of PERMISSIONS) if (!FEATURES[feature].applicable.includes(p)) out[p] = false;
  if (orgType === "customer") {
    if (CUSTOMER_FORBIDDEN.includes(feature)) return emptyRow();
    if (out.scope === "all") out.scope = "org";
  }
  if (SUPER_ADMIN_ONLY.includes(feature)) return emptyRow();
  return out;
}
```

`sanitizeRow` dijalankan **saat menulis** (`writeMatrix`) maupun **saat membaca** (`loadRoleMatrix`), sehingga baris DB yang diedit manual pun tidak bisa membuka akses terlarang.

- **Role customer** tidak pernah mendapat Klasifikasi, Board, Tugas Saya, dan menu administrasi; scope `all` diturunkan ke `org` (PRD §5.1 "Batas aman").
- **`roles`** dikosongkan untuk semua role yang tidak terkunci → hanya Super Admin (role `is_locked`) yang lolos `requirePermission(v, "roles", …)`.
- **Super Admin** (`is_locked = true`): `loadRoleMatrix` mengembalikan `fullRow` untuk semua fitur; `updateRolePermissions`, `updateRoleInfo`, `resetRoleToDefault` menolak role terkunci ("Role Super Admin terkunci"). Sistem tidak bisa kehilangan admin.

---

## 6. Penjaga layar (`src/server/screen.ts`)

Setiap `page.tsx` layar memanggil `requireScreen("<KODE>")`:

```ts
export async function requireScreen(code: string): Promise<Viewer> {
  const v = await getViewer();
  const path = `/${code.toLowerCase()}`;
  if (!v) redirect(`/login?next=${encodeURIComponent(path)}`);
  const audience = AUDIENCE[code.split("-")[0]] ?? "any";   // C → customer, T → team, SA → superadmin
  const ok = audience === "any" || (audience === "customer" && v.orgType === "customer")
    || (audience === "team" && v.orgType === "vendor") || (audience === "superadmin" && v.isSuperAdmin);
  const feature = SCREEN_FEATURE[code];
  if (!ok || (feature && !can(v, feature, "view"))) redirect(homeFor(v, await isMobileRequest()));
  return v;
}
```

1. Belum login → `/login?next=/<kode>`.
2. Prefix kode menentukan pihak: `C-*` customer, `T-*` tim (vendor), `SA-*` Super Admin.
3. `SCREEN_FEATURE` memetakan kode layar → fitur yang wajib punya izin Lihat (mis. `"T-D04": "board"`, `"T-D08": "credit"`, `"SA-M16": "audit_log"`).
4. Gagal → redirect ke beranda masing-masing (`homeFor`), bukan halaman error (PRD §5.1 "akses langsung lewat URL ditolak").

`homeFor(v, mobile)`: customer → `/c-m02` / `/c-d01`; Super Admin mobile → `/sa-m00`; tim mobile → `/t-m14` (bila punya dashboard) atau `/t-m01`; tim desktop → `/t-d01`, `/t-d06`, atau `/t-d02`.

Layar baru wajib ditambahkan ke `SCREEN_FEATURE` bila menampilkan data fitur tertentu. Daftar kode layar: [03-struktur-proyek.md](03-struktur-proyek.md).

---

## 7. Menyembunyikan menu & tombol di UI

PRD §5.1: tombol tanpa izin **disembunyikan** (bukan di-disable); penegakan tetap di server.

Dua mekanisme:

1. **Props dari page (server)** — pola utama. Page menghitung boolean lalu mengirimnya ke komponen layar:
   ```tsx
   // src/app/(team)/t-d02/page.tsx
   canDelete: can(v, "tickets", "delete"),
   // src/app/(mobile)/sa-m04/page.tsx
   <Screen modules={modules} canCreate={can(v, "md_modules", "create")} canUpdate={can(v, "md_modules", "update")} canDelete={can(v, "md_modules", "delete")} />
   ```
   Banyak service juga mengembalikan objek `can` / `actions` yang sudah memperhitungkan status + izin, mis. `getTicketDetail().actions.approveScope/requestScopeRevision/cancelScopeApproval` dan `.team.actions.draftScope/editScope/setMandays/…`, `getRelease().can.publish`, `getTicketDetail().actions` dan `.team.actions`, `getBoard().canCreate/canUpdate/canDelete`. UI cukup membaca flag tersebut — jangan menduplikasi aturan status di komponen.

2. **`useCan()` di client** (`src/components/app/app-context.tsx`):
   ```ts
   /** Izin di client - hanya untuk menyembunyikan menu/tombol; penegakan tetap di server (PRD §5.1). */
   export function useCan() {
     const app = useApp();
     return (feature: FeatureKey, perm: Permission = "view") => !!app?.perms[feature]?.[perm];
   }
   ```
   Data berasal dari `sessionOf(v)` (`screen.ts`) yang dikirim ke `AppProvider`: profil ringkas, `features` (menu yang boleh tampil), dan `perms` (matriks). Contoh pemakaian: `AdminTabs.tsx`, `SAMenu.tsx`.

Perubahan matriks berlaku saat user membuka/refresh halaman berikutnya (matriks dibaca ulang di setiap request oleh `loadViewer`). Detail komponen: [09-frontend.md](09-frontend.md).

---

## 8. Manajemen user & role (`src/server/services/admin.ts`)

### User (Master Data → User)

| Fungsi | Izin | Aturan |
|---|---|---|
| `createUser(v, input & { password })` | `md_users.create` | Validasi Zod `userInput` (username `^[a-z0-9._]{3,32}$`, WA dinormalisasi ke `62…`); role harus sepihak dengan organisasi (`assertRoleMatchesOrg`); username unik; insert `users` + `accounts` (hash password); audit |
| `updateUser(v, userId, patch)` | `md_users.update` | Tidak bisa menonaktifkan diri sendiri; nonaktif → semua sesi dihapus; ganti nomor WA → `wa_verified_at = null` |
| `resetPassword(v, userId, pwd)` | `md_users.update` | Min. 8 karakter; semua sesi dicabut |
| `revokeUserSessions(v, userId, sessionId?)` | `md_users.update` (kecuali sesi milik sendiri) | Audit `Auth`/`session`/`delete` |
| `listUsers(v, q?)` | `md_users.view` | Termasuk `lastActiveAt` (subquery `sessions` dengan `outer("users")`) |

### Role & Hak Akses (hanya Super Admin karena guardrail `roles`)

| Fungsi | Izin | Aturan |
|---|---|---|
| `listRoles(v)` | `roles.view` | Matriks tersanitasi + jumlah user + `granted/total` izin |
| `createRole(v, { name, description, orgType, copyFromRoleId? })` | `roles.create` | Bisa menyalin matriks role lain |
| `updateRolePermissions(v, roleId, matrix)` | `roles.update` | Tolak role terkunci; merge dengan matriks lama → `writeMatrix` (hapus + insert ulang, tersanitasi); **satu baris audit per fitur yang berubah** (`entity: role.<feature>`, sebelum → sesudah) |
| `updateRoleInfo(v, roleId, patch)` | `roles.update` | Tolak role terkunci |
| `duplicateRole(v, roleId)` | `roles.create` | Nama `<role> (salinan)` |
| `resetRoleToDefault(v, roleId)` | `roles.update` | Hanya role bawaan non-terkunci → `defaultMatrix(systemKey)` |
| `deleteRole(v, roleId)` | `roles.delete` | Hanya role custom yang tidak punya user |

---

## 9. Autentikasi API key untuk `/api/v1`

API publik tidak memakai cookie sesi. Detail endpoint ada di [08-api-dan-webhook.md](08-api-dan-webhook.md); ringkasan sisi auth:

1. Header `Authorization: Bearer pms_<base64url>`. `authenticateApiKey()` men-hash key (SHA-256) dan mencari `api_keys.key_hash`; key dicabut (`revoked_at`) atau kedaluwarsa (`expires_at < now`) → `null` → **401**. `last_used_at` diperbarui.
2. `authApi(req, scope)` memeriksa scope (`tickets:write`, `tickets:read`, `reports:read`) → **403** bila tidak ada; lalu rate limit per key (Pengaturan `api.rateLimitPerMinute`, default 60) → **429**.
3. Dibuat **Viewer sintetis** organisasi pemilik key: semua fitur kosong kecuali `tickets` dan `reports` (`fullRow` dengan scope `org`), `id = "api-key-<id>"`, `roleName = "API"`. Service yang sama (`listTickets`, `getTicketDetail`, `monthlyReport`) dipakai ulang sehingga aturan data customer tetap berlaku.
4. `POST /api/v1/tickets` tidak membuat tiket atas nama key, tetapi atas nama **pelapor** (`reporterViewer`: username user aktif di organisasi pemilik key) — izin `tickets.create` milik pelapor tetap dicek di `createTicket`.

Key mentah hanya ditampilkan sekali saat `createApiKey` / `rotateApiKey` (izin `settings.update`); yang disimpan hanya `prefix` dan hash.
