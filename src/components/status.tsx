import { Check, Droplets, Flame, Shirt, Sparkles, Wind, Zap, type LucideIcon } from "lucide-react";

import {
  STATUS_PESANAN,
  indeksStatus,
  type IkonLayanan,
  type StatusBayar,
  type StatusPesanan,
} from "@/lib/laundry";
import { cn } from "@/lib/utils";

const KELAS_STATUS: Record<StatusPesanan, string> = {
  Menunggu: "bg-st-wait/12 text-st-wait ring-st-wait/25",
  Diproses: "bg-st-process/12 text-st-process ring-st-process/25",
  "Sedang Dikeringkan": "bg-st-dry/12 text-st-dry ring-st-dry/25",
  "Siap Diambil": "bg-st-ready/12 text-st-ready ring-st-ready/25",
  Selesai: "bg-st-done/12 text-st-done ring-st-done/25",
};

const TITIK_STATUS: Record<StatusPesanan, string> = {
  Menunggu: "bg-st-wait",
  Diproses: "bg-st-process",
  "Sedang Dikeringkan": "bg-st-dry",
  "Siap Diambil": "bg-st-ready",
  Selesai: "bg-st-done",
};

export function titikStatus(status: StatusPesanan): string {
  return TITIK_STATUS[status];
}

export function StatusBadge({ status, className }: { status: StatusPesanan; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        KELAS_STATUS[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", TITIK_STATUS[status])} aria-hidden />
      {status}
    </span>
  );
}

export function BayarBadge({ status }: { status: StatusBayar }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        status === "Lunas"
          ? "bg-success/12 text-success ring-success/25"
          : "bg-warning/12 text-warning ring-warning/25",
      )}
    >
      {status}
    </span>
  );
}

/** Garis kemajuan 5 tahap status cucian. */
export function ProgressPesanan({ status }: { status: StatusPesanan }) {
  const aktif = indeksStatus(status);
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label={`Status cucian: ${status}`}>
      {STATUS_PESANAN.map((s, i) => {
        const lewat = i < aktif || status === "Selesai";
        const kini = i === aktif && status !== "Selesai";
        return (
          <li key={s} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
            <div className="flex w-full items-center">
              <span
                className={cn("h-1 flex-1 rounded-full", i === 0 && "invisible", i <= aktif ? "bg-primary" : "bg-border")}
              />
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors",
                  lewat && "bg-primary text-primary-foreground",
                  kini && "bg-sky text-navy ring-4 ring-sky/25",
                  !lewat && !kini && "bg-muted text-muted-foreground",
                )}
              >
                {lewat ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span
                className={cn(
                  "h-1 flex-1 rounded-full",
                  i === STATUS_PESANAN.length - 1 && "invisible",
                  i < aktif ? "bg-primary" : "bg-border",
                )}
              />
            </div>
            <span
              className={cn(
                "text-[11px] leading-tight sm:text-xs",
                kini || lewat ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {s}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const IKON: Record<IkonLayanan, LucideIcon> = {
  wind: Wind,
  shirt: Shirt,
  sparkles: Sparkles,
  iron: Flame,
  zap: Zap,
  droplets: Droplets,
};

export const LABEL_IKON: Record<IkonLayanan, string> = {
  wind: "Angin (pengering)",
  shirt: "Kemeja",
  sparkles: "Kilau",
  iron: "Setrika",
  zap: "Kilat",
  droplets: "Tetes air",
};

export function IkonLayananView({ ikon, className }: { ikon: IkonLayanan; className?: string }) {
  const Ikon = IKON[ikon] ?? Shirt;
  return <Ikon className={className} aria-hidden />;
}
