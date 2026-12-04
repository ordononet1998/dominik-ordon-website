import { Music2 } from "lucide-react";

import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-8%,#13223d_0%,transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_32%_at_100%_100%,rgba(200,35,51,0.16)_0%,transparent_62%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_36%_28%_at_0%_80%,rgba(14,23,41,0.9)_0%,transparent_70%)]" />
      </div>

      <div
        className={cn(
          "relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center",
          "px-6 py-16 sm:px-8 sm:py-24",
        )}
      >
        <p className="flex items-center gap-3 text-xs font-medium tracking-[0.28em] text-muted uppercase">
          <Music2 className="size-4 text-accent" aria-hidden />
          Wersja robocza
        </p>

        <h1 className="mt-6 font-heading text-5xl leading-[1.05] font-medium tracking-tight text-foreground sm:text-7xl">
          Dominik Ordon
        </h1>

        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted sm:text-xl">
          Muzyka na żywo · Wizytówka koncertowa — wersja robocza
        </p>

        <div
          className="mt-10 h-px w-24 bg-linear-to-r from-accent to-transparent"
          aria-hidden
        />

        <p className="mt-8 text-sm leading-relaxed text-muted">
          Środowisko{" "}
          <span className="text-foreground">Preview</span>
          <span className="px-2 text-white/25" aria-hidden>
            ·
          </span>
          sekcje docelowe powstaną w kolejnej fazie
        </p>
      </div>
    </main>
  );
}
