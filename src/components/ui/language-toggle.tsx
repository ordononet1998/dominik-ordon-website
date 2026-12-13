"use client";

import type { Locale } from "@/types/locale";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  locale,
  onChange,
  ariaLabel,
  className,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "relative inline-grid h-11 shrink-0 grid-cols-2 items-center rounded-full border border-white/15 bg-[#0c1424]/80 p-1",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-accent transition-transform duration-300 ease-out",
          locale === "en" && "translate-x-full",
        )}
      />
      {(["pl", "en"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(code)}
            className={cn(
              "relative z-10 inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors",
              active ? "text-white" : "text-muted hover:text-foreground",
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
