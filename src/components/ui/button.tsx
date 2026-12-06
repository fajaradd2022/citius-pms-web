import Link from "next/link";
import { LoaderCircleIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Tombol standar (pola mockup P-01…P-05).
 * - variant: `primary` merah · `secondary` putih bergaris · `soft` merah muda · `success` hijau · `danger` (= primary, untuk aksi destruktif) · `ghost`.
 * - size: `sm` tombol toolbar (12/6, teks 13) · `md` tombol dialog/form (16/10, teks 14) · `lg` CTA mobile (tinggi 48).
 * - `pill` → sudut bulat penuh (chip/aksi kecil). `href` → dirender sebagai Link. `loading` → spinner & nonaktif.
 * Ukuran khusus mockup (mis. `h-[44px]`, `w-full`, `text-[13px]`) lewat `className` - menimpa bawaan (tailwind-merge).
 */
export type ButtonVariant = "primary" | "secondary" | "soft" | "success" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  danger: "bg-primary text-white hover:bg-primary-hover",
  secondary: "bg-surface text-ink outline outline-offset-[-0.5px] outline-line hover:bg-canvas",
  soft: "bg-primary-tint text-primary-hover hover:brightness-95",
  success: "bg-success text-white hover:bg-success-dark",
  ghost: "text-ink-2 hover:bg-canvas hover:text-ink",
};
const SIZE: Record<ButtonSize, string> = {
  sm: "gap-[8px] rounded-[10px] px-[12px] py-[6px] text-[13px]",
  md: "gap-[8px] rounded-[10px] px-[16px] py-[10px] text-[14px]",
  lg: "h-[48px] gap-[8px] rounded-[10px] px-[16px] text-[14px]",
};
const ICON: Record<ButtonSize, string> = { sm: "size-[14px]", md: "size-[16px]", lg: "size-[18px]" };

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string, pill = false) {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
    VARIANT[variant],
    SIZE[size],
    pill && "rounded-full",
    extra,
  );
}

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  icon?: LucideIcon;
  /** Kelas ikon (mis. warna berbeda dari teks). */
  iconClassName?: string;
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
};
type AsLink = Common & { href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className">;
type AsButton = Common & { href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function Button({ variant, size = "md", pill, icon: Icon, iconClassName, loading, className, children, href, ...rest }: AsLink | AsButton) {
  const content = (
    <>
      {loading ? <LoaderCircleIcon className={cn(ICON[size], "shrink-0 animate-spin")} /> : Icon && <Icon className={cn(ICON[size], "shrink-0", iconClassName)} />}
      {children}
    </>
  );
  const cls = buttonClass(variant, size, className, pill);
  if (href !== undefined) {
    return (
      <Link href={href} className={cls} {...(rest as Omit<React.ComponentProps<typeof Link>, "href" | "className">)}>
        {content}
      </Link>
    );
  }
  const btn = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={btn.type ?? "button"} {...btn} disabled={btn.disabled || loading} aria-busy={loading || undefined} className={cls}>
      {content}
    </button>
  );
}
