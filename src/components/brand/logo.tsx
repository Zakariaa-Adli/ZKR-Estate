import Image from "next/image";
import Link from "next/link";
import { BRAND_NAME, LOGO_SRC } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LogoMark({
  size = 36,
  className
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-white/20 bg-white p-0.5",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={LOGO_SRC}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export function BrandLogo({
  href = "/",
  tone = "ink",
  label,
  size = 36,
  textClassName
}: {
  href?: string;
  tone?: "ink" | "light";
  label: string;
  size?: number;
  textClassName?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2.5 rounded-sm"
    >
      <LogoMark size={size} />
      <span
        className={cn(
          "whitespace-nowrap text-[17px] font-semibold leading-none tracking-tight",
          tone === "light" ? "text-fg" : "text-on-ink",
          textClassName
        )}
      >
        {BRAND_NAME}
      </span>
    </Link>
  );
}
