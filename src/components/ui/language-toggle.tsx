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
  const next: Locale = locale === "pl" ? "en" : "pl";

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={locale === "en"}
      title={ariaLabel}
      onClick={() => onChange(next)}
      className={cn(
        "relative inline-grid h-11 min-w-[5.5rem] shrink-0 cursor-pointer grid-cols-2 items-center rounded-full border border-white/15 bg-[#0c1424]/80 p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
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
          <span
            key={code}
            aria-hidden
            className={cn(
              "relative z-10 inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors duration-300",
              active ? "text-white" : "text-muted",
            )}
          >
            {code}
          </span>
        );
      })}
    </button>
  );
}
