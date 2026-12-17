import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Loader, RotateCcw, Users, Wallet } from "lucide-react";
import { toast } from "sonner";

import { JudulHalaman, StatCard } from "@/components/bits";
import { BayarBadge, StatusBadge, titikStatus } from "@/components/status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { STATUS_PESANAN, formatRupiah, formatTanggal } from "@/lib/laundry";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — LaundryKu" },
      { name: "description", content: "Statistik pesanan, pendapatan, dan pelanggan LaundryKu." },
      { property: "og:title", content: "Dashboard Admin — LaundryKu" },
      { property: "og:description", content: "Statistik pesanan, pendapatan, dan pelanggan LaundryKu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardAdmin,
});

function DashboardAdmin() {
  const { db, resetData } = useStore();
  const { orders } = db;
  const pelanggan = db.users.filter((u) => u.role === "client");
  const pendapatan = orders.filter((o) => o.statusBayar === "Lunas").reduce((t, o) => t + o.total, 0);
  const piutang = orders.filter((o) => o.statusBayar === "Belum Bayar").reduce((t, o) => t + o.total, 0);
  const aktif = orders.filter((o) => o.status !== "Selesai").length;
  const terbaru = [...orders].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 6);
  const maks = Math.max(1, ...STATUS_PESANAN.map((s) => orders.filter((o) => o.status === s).length));

  const perLayanan = db.services
    .map((l) => ({
      nama: l.nama,
      jumlah: orders.filter((o) => o.layananId === l.id).length,
      nilai: orders.filter((o) => o.layananId === l.id).reduce((t, o) => t + o.total, 0),
    }))
    .sort((a, b) => b.nilai - a.nilai);
  const maksNilai = Math.max(1, ...perLayanan.map((p) => p.nilai));

  return (
    <div className="space-y-8">
      <JudulHalaman
        judul="Dashboard Admin"
        deskripsi="Ringkasan operasional LaundryKu."
        aksi={
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <RotateCcw /> Reset data demo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset semua data demo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Pesanan, pelanggan, dan layanan akan dikembalikan ke data contoh awal. Perubahan
                  yang sudah dibuat akan hilang.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetData();
                    toast.success("Data demo dikembalikan ke awal.");
                  }}
                >
                  Ya, reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard gelap label="Pendapatan (lunas)" nilai={formatRupiah(pendapatan)} keterangan={`${formatRupiah(piutang)} belum dibayar`} ikon={Wallet} />
        <StatCard label="Total pesanan" nilai={String(orders.length)} keterangan="Semua pesanan tercatat" ikon={ClipboardList} />
        <StatCard label="Pesanan aktif" nilai={String(aktif)} keterangan="Belum berstatus Selesai" ikon={Loader} />
        <StatCard label="Pelanggan" nilai={String(pelanggan.length)} keterangan="Akun client terdaftar" ikon={Users} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Pesanan per status</h2>
          <ul className="mt-5 space-y-4">
            {STATUS_PESANAN.map((s) => {
              const n = orders.filter((o) => o.status === s).length;
              return (
                <li key={s}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{s}</span>
                    <span className="font-bold">{n}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", titikStatus(s))} style={{ width: `${(n / maks) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Nilai pesanan per layanan</h2>
          {perLayanan.length === 0 ? (
            <p className="mt-5 text-sm text-muted-foreground">Belum ada layanan.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {perLayanan.map((p) => (
                <li key={p.nama}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate font-medium">
                      {p.nama} <span className="text-muted-foreground">· {p.jumlah} pesanan</span>
                    </span>
                    <span className="shrink-0 font-bold">{formatRupiah(p.nilai)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(p.nilai / maksNilai) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border bg-card shadow-soft">
        <div className="flex items-center justify-between gap-3 p-5">
          <h2 className="text-lg font-bold">Pesanan terbaru</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/admin/pesanan">
              Kelola pesanan <ArrowRight />
            </Link>
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">ID</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Layanan</TableHead>
              <TableHead>Tanggal masuk</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Pembayaran</TableHead>
              <TableHead className="pr-5">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {terbaru.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Belum ada pesanan.
                </TableCell>
              </TableRow>
            ) : null}
            {terbaru.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="whitespace-nowrap pl-5 font-semibold">{o.id}</TableCell>
                <TableCell className="whitespace-nowrap">{o.namaPelanggan}</TableCell>
                <TableCell className="whitespace-nowrap">{o.namaLayanan}</TableCell>
                <TableCell className="whitespace-nowrap">{formatTanggal(o.tanggalMasuk)}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-semibold">{formatRupiah(o.total)}</TableCell>
                <TableCell><BayarBadge status={o.statusBayar} /></TableCell>
                <TableCell className="pr-5"><StatusBadge status={o.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
