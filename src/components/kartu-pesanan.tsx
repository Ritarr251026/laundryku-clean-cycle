import { CalendarClock, CalendarDays, Scale, StickyNote } from "lucide-react";
import type { ReactNode } from "react";

import { BayarBadge, ProgressPesanan, StatusBadge } from "@/components/status";
import { formatBerat, formatRupiah, formatTanggal, type Pesanan } from "@/lib/laundry";

export function KartuPesanan({ pesanan, aksi }: { pesanan: Pesanan; aksi?: ReactNode }) {
  return (
    <article className="rounded-2xl border bg-card p-5 shadow-soft" data-testid={`pesanan-${pesanan.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">{pesanan.id}</p>
          <h3 className="truncate text-lg font-bold">{pesanan.namaLayanan}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BayarBadge status={pesanan.statusBayar} />
          <StatusBadge status={pesanan.status} />
        </div>
      </div>

      <div className="mt-5">
        <ProgressPesanan status={pesanan.status} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Scale className="size-3.5" aria-hidden /> Berat
          </dt>
          <dd className="mt-1 font-semibold">{formatBerat(pesanan.berat)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden /> Tanggal masuk
          </dt>
          <dd className="mt-1 font-semibold">{formatTanggal(pesanan.tanggalMasuk)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarClock className="size-3.5" aria-hidden /> Estimasi selesai
          </dt>
          <dd className="mt-1 font-semibold">{formatTanggal(pesanan.estimasiSelesai)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Total biaya</dt>
          <dd className="mt-1 text-base font-extrabold">{formatRupiah(pesanan.total)}</dd>
        </div>
      </dl>

      {pesanan.catatan ? (
        <p className="mt-4 flex gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          <StickyNote className="mt-0.5 size-4 shrink-0" aria-hidden /> {pesanan.catatan}
        </p>
      ) : null}

      {aksi ? <div className="mt-4 flex justify-end">{aksi}</div> : null}
    </article>
  );
}
