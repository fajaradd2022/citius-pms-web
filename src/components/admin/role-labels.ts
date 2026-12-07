import { useTranslations } from "next-intl";

/**
 * Nama & deskripsi role bawaan (PRD §5.1) dalam bahasa aktif. Role bawaan disimpan di DB dengan teks Indonesia
 * (`ensureSystemRoles`); selama teksnya belum diubah admin, tampilkan terjemahan katalog `admin.systemRoles`.
 * Role custom - atau role bawaan yang sudah diganti namanya - tetap memakai teks tersimpan.
 */
const BUILT_IN: Record<string, { name: string; description: string }> = {
  pic: { name: "PIC DSSP", description: "Pelapor: buat tiket, UAT, setujui ruang lingkup CR tiketnya" },
  approver: { name: "Approver DSSP", description: "Semua hak PIC + setujui ruang lingkup CR organisasi, lihat kredit & laporan bulanan" },
  l1: { name: "L1 – Operation", description: "Terima tiket, prioritas, klasifikasi awal, jawab pertanyaan" },
  l2: { name: "L2 – Project Supervisor", description: "Analisis vs Baseline, Bug/CR, ruang lingkup CR, board, release" },
  l3: { name: "L3 – Developer", description: "Kerjakan kartu, mandays & jadwal CR" },
  l4: { name: "L4 – Management", description: "Putuskan sengketa, lihat semua dashboard" },
  super_admin: { name: "Super Admin", description: "Semua izin (terkunci)" },
};

type RoleLike = { name: string; description?: string; systemKey?: string | null };

export function useRoleText() {
  const t = useTranslations("admin.systemRoles");
  const builtIn = (r: RoleLike) => (r.systemKey && BUILT_IN[r.systemKey] ? r.systemKey : null);
  return {
    name: (r: RoleLike) => {
      const k = builtIn(r);
      return k && r.name === BUILT_IN[k].name ? t(`${k}.name`) : r.name;
    },
    description: (r: RoleLike) => {
      const k = builtIn(r);
      return k && r.description === BUILT_IN[k].description ? t(`${k}.description`) : (r.description ?? "");
    },
  };
}
