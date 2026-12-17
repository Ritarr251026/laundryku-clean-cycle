import { WashingMachine } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({ className, terang = false }: { className?: string; terang?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-extrabold", className)}>
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl shadow-soft",
          terang ? "bg-sky text-navy" : "bg-primary text-primary-foreground",
        )}
      >
        <WashingMachine className="size-5" aria-hidden />
      </span>
      <span className="text-lg tracking-tight">
        Laundry<span className={terang ? "text-sky" : "text-ring"}>Ku</span>
      </span>
    </span>
  );
}
