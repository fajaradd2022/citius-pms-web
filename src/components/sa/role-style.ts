import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Building2Icon, ShieldIcon, UserCogIcon, type LucideIcon } from "lucide-react";

/** Ikon & warna role di SA-M17/SA-M18 (mengikuti mockup): per role bawaan, abu-abu untuk role custom. */
export function roleStyle(systemKey: string | null, orgType: "customer" | "vendor"): { icon: LucideIcon; tint: string; color: string } {
  switch (systemKey) {
    case "l1":
      return { icon: UserCogIcon, tint: "bg-info-tint", color: "text-[#1D4ED8]" };
    case "l2":
      return { icon: UserCogIcon, tint: "bg-[#FFEDD5]", color: "text-[#9A3412]" };
    case "l3":
      return { icon: UserCogIcon, tint: "bg-[#E0E7FF]", color: "text-navy" };
    case "l4":
      return { icon: UserCogIcon, tint: "bg-line", color: "text-ink" };
    case "super_admin":
      return { icon: ShieldIcon, tint: "bg-primary-tint", color: "text-primary-hover" };
    case "pic":
      return { icon: Building2Icon, tint: "bg-[#CCFBF1]", color: "text-[#115E59]" };
    case "approver":
      return { icon: Building2Icon, tint: "bg-purple-tint", color: "text-[#5B21B6]" };
    default:
      return { icon: orgType === "customer" ? Building2Icon : UserCogIcon, tint: "bg-line-2", color: "text-ink-soft" };
  }
}

/**
 * Teks bawaan role sistem (sama dengan `ensureSystemRoles` di service admin). Selama nama/deskripsi tersimpan
 * masih bawaan, tampilannya diterjemahkan dari katalog `sa.role`; role custom / yang sudah diganti namanya
 * tampil apa adanya.
 */
const SYSTEM_ROLE_TEXT: Record<string, { name: string; description: string }> = {
  pic: { name: "PIC DSSP", description: "Pelapor: buat tiket, UAT, setujui ruang lingkup CR tiketnya" },
  approver: { name: "Approver DSSP", description: "Semua hak PIC + setujui ruang lingkup CR organisasi, lihat kredit & laporan bulanan" },
  l1: { name: "L1 – Operation", description: "Terima tiket, prioritas, klasifikasi awal, jawab pertanyaan" },
  l2: { name: "L2 – Project Supervisor", description: "Analisis vs Baseline, Bug/CR, ruang lingkup CR, board, release" },
  l3: { name: "L3 – Developer", description: "Kerjakan kartu, mandays & jadwal CR" },
  l4: { name: "L4 – Management", description: "Putuskan sengketa, lihat semua dashboard" },
  super_admin: { name: "Super Admin", description: "Semua izin (terkunci)" },
};

/** `name(systemKey, stored)` / `description(systemKey, stored)`; tanpa systemKey dicocokkan lewat nama bawaan. */
export function useRoleText() {
  const t = useTranslations("sa.role");
  return useMemo(() => {
    const key = (systemKey: string | null | undefined, storedName: string) =>
      systemKey ?? Object.keys(SYSTEM_ROLE_TEXT).find((k) => SYSTEM_ROLE_TEXT[k].name === storedName) ?? null;
    return {
      name: (systemKey: string | null | undefined, stored: string) => {
        const k = key(systemKey, stored);
        return k && SYSTEM_ROLE_TEXT[k]?.name === stored ? t(`${k}.name`) : stored;
      },
      description: (systemKey: string | null | undefined, storedName: string, stored: string) => {
        const k = key(systemKey, storedName);
        return k && SYSTEM_ROLE_TEXT[k]?.description === stored ? t(`${k}.description`) : stored;
      },
    };
  }, [t]);
}
