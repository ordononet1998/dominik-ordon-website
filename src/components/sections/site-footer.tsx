import { container } from "@/lib/layout";
import { cn } from "@/lib/utils";

export function SiteFooter({ name, city }: { name: string; city: string }) {
  return (
    <footer className="border-t border-white/10 py-8">
      <div className={cn(container, "flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between")}>
        <p className="font-heading text-base text-foreground">{name}</p>
        <p className="flex gap-4">
          <span>{city}</span>
          <a href="/admin" className="text-foreground underline decoration-white/20 underline-offset-4">
            Edycja
          </a>
        </p>
      </div>
    </footer>
  );
}
