import { StatusBar } from "@/components/layout/StatusBar";
import { SAMenu } from "@/components/sa/SAMenu";
import { SCREEN_CLASS } from "@/components/sa/SAHeader";

/**
 * SA-M00 · Menu ⋮ (Super Admin) - beranda Super Admin di HP (PRD §12.3).
 * Sumber tampilan: design-mockup-dssp.pen › 04b Mobile Super Admin (node EuvQE).
 * Nama, inisial & badge dari sesi (`useApp()`); Keluar memanggil `logoutAction`.
 */
export default function SAM00MenuSuperAdmin({ today }: { today: string }) {
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAMenu today={today} />
    </div>
  );
}
