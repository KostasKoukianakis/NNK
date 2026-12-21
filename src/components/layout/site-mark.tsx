
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import { HOSPITAL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SiteMark({ className, light = true }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("site-mark flex items-center gap-[0.55em]", className)}>
      <Image
        src="/media/hospital/nnk.png"
        alt=""
        width={200}
        height={232}
        sizes="64px"
        preload
        className="site-mark-logo shrink-0 object-contain"
      />
      <span className="flex min-w-0 flex-col">
        <span className={cn("site-mark-word", light ? "text-white" : "text-[var(--blue)]")}>
          <T>{HOSPITAL.shortName}</T>
        </span>
        <span className={cn("site-mark-sub truncate", light ? "text-white/65" : "text-[var(--blue)]/65")}>
          <T>{HOSPITAL.name}</T>
        </span>
      </span>
    </span>
  );
}
