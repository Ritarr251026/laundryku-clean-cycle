import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  nilai,
  keterangan,
  ikon: Ikon,
  gelap = false,
}: {
  label: string;
  nilai: string;
  keterangan?: string;
  ikon: LucideIcon;
  gelap?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-soft",
        gelap ? "border-transparent bg-hero text-primary-foreground" : "bg-card",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn("text-sm font-medium", gelap ? "text-primary-foreground/75" : "text-muted-foreground")}>
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-extrabold tracking-tight">{nilai}</p>
        </div>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl",
            gelap ? "bg-primary-foreground/15" : "bg-secondary text-primary",
          )}
        >
          <Ikon className="size-5" aria-hidden />
        </span>
      </div>
      {keterangan ? (
        <p className={cn("mt-3 text-xs", gelap ? "text-primary-foreground/75" : "text-muted-foreground")}>
          {keterangan}
        </p>
      ) : null}
    </div>
  );
}

export function JudulHalaman({
  judul,
  deskripsi,
  aksi,
}: {
  judul: string;
  deskripsi?: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{judul}</h1>
        {deskripsi ? <p className="mt-1 text-sm text-muted-foreground">{deskripsi}</p> : null}
      </div>
      {aksi ? <div className="no-print flex shrink-0 flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

export function Kosong({
  ikon: Ikon,
  judul,
  deskripsi,
  aksi,
}: {
  ikon: LucideIcon;
  judul: string;
  deskripsi: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
        <Ikon className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-bold">{judul}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{deskripsi}</p>
      {aksi ? <div className="mt-5">{aksi}</div> : null}
    </div>
  );
}

export function Memuat() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Memuat">
      <span className="size-9 animate-spin rounded-full border-4 border-secondary border-t-primary" />
    </div>
  );
}
