import Image from "next/image";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ name, src, size = 40, className }: AvatarProps) {
  const dimension = { width: size, height: size };
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        {...dimension}
        className={cn("shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ ...dimension, fontSize: Math.max(11, Math.round(size * 0.34)) }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-zellige-subtle font-semibold text-zellige-dark",
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
