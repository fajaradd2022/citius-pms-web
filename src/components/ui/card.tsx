import { cn } from "@/lib/cn";

/** Kartu konten standar: latar putih, garis tipis, sudut 12px (pola semua layar mockup). */
export function Card({ as: Tag = "section", padded = true, className, children, ...rest }: { as?: "section" | "div" | "article" | "aside"; padded?: boolean; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag {...rest} className={cn("flex w-full flex-col items-start rounded-[12px] bg-surface outline outline-offset-[-0.5px] outline-line", padded ? "gap-[14px] p-[20px]" : "overflow-hidden", className)}>
      {children}
    </Tag>
  );
}

/** Judul kartu + aksi di kanan (opsional). */
export function CardHeader({ title, description, actions }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex w-full items-start gap-[12px]">
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
        {description && <p className="text-[12px] leading-[18px] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-[8px]">{actions}</div>}
    </div>
  );
}
