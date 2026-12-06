import { notFound } from "next/navigation";

/**
 * Spesifikasi pola UI P-01…P-05 (dialog, toast, interaksi tabel, state kosong/loading/error, sheet mobile)
 * dari mockup - referensi pengembangan seperti galeri `/layar`, tidak tersedia di production.
 * Implementasi nyata: `src/components/ui/*`, `src/components/app/confirm-dialog.tsx`, `src/components/data-table/*`.
 */
export default function PatternsLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
