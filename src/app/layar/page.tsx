import Link from "next/link";
import { notFound } from "next/navigation";
import { MonitorIcon, SmartphoneIcon, TicketIcon } from "lucide-react";
import { GROUP_LABEL, SCREENS, type ScreenGroup } from "@/lib/screens";

const ORDER: ScreenGroup[] = ["cd", "td", "cm", "tm", "sa", "pp"];

/** Galeri 101 layar mockup - hanya untuk pengembangan (tidak tersedia di production). */
export default function Home() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-10">
      <header className="mb-8 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-[10px] bg-primary">
          <TicketIcon className="size-5 text-white" />
        </div>
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-ink">Citius PMS · Intraweb DSSP</h1>
          <p className="text-[13px] text-ink-2">
            {SCREENS.length} layar hasil export mockup pen.dev (Next.js + Tailwind). Klik untuk membuka.
          </p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {ORDER.map((g) => {
          const list = SCREENS.filter((s) => s.group === g);
          return (
            <section key={g} className="rounded-card border border-line bg-surface p-5">
              <h2 className="mb-3 flex items-center gap-2 text-[14px] font-semibold text-ink">
                {list[0]?.kind === "mobile" ? (
                  <SmartphoneIcon className="size-4 text-ink-2" />
                ) : (
                  <MonitorIcon className="size-4 text-ink-2" />
                )}
                {GROUP_LABEL[g]}
                <span className="ml-auto rounded-full bg-line-2 px-2 py-0.5 text-[11px] font-bold text-ink-2">
                  {list.length}
                </span>
              </h2>
              <ul className="divide-y divide-line-2">
                {list.map((s) => (
                  <li key={s.code}>
                    <Link href={s.href} className="flex items-baseline gap-3 py-2 text-[13px] hover:text-primary">
                      <span className="w-[64px] shrink-0 font-mono text-[12px] font-semibold text-ink-2">{s.code}</span>
                      <span className="text-ink">{s.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
