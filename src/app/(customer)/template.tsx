import { PageTransition } from "@/components/ScreenFrame";

/** Dibuat ulang setiap navigasi → animasi masuk/keluar halaman (sidebar di layout tidak ikut beranimasi). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition className="flex h-fit w-full flex-col items-start">{children}</PageTransition>;
}
