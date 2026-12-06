import { MobileScroll } from "@/components/ScreenFrame";

/** Area scroll dibuat ulang setiap navigasi → halaman baru mulai dari atas, dengan animasi transisi. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <MobileScroll>{children}</MobileScroll>;
}
