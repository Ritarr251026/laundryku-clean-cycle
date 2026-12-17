import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, Printer, Scale, Wallet, WalletCards } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { JudulHalaman, StatCard } from "@/components/bits";
import { BayarBadge, StatusBadge } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBerat, formatRupiah, formatTanggal } from "@/lib/laundry";
import { useStore } from "@/lib/store";
import { keCsv, unduhBlob } from "@/lib/unduh";

export const Route = createFileRoute("/admin/laporan")({
  head: () => ({
    meta: [
      { title: "Laporan Transaksi — LaundryKu" },
      { name: "description", content: "Laporan transaksi laundry berdasarkan periode dan status pembayaran." },
      { property: "og:title", content: "Laporan Transaksi — LaundryKu" },
      { property: "og:description", content: "Laporan transaksi laundry berdasarkan periode dan status pembayaran." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HalamanLaporan,
});

function HalamanLaporan() {
  const { db } = useStore();
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [bayar, setBayar] = useState("semua");

  const data = db.orders
    .filter((o) => (!dari || o.tanggalMasuk >= dari) && (!sampai || o.tanggalMasuk <= sampai))
    .filter((o) => bayar === "semua" || o.statusBayar === bayar)
    .sort((a, b) => a.tanggalMasuk.localeCompare(b.tanggalMasuk) || a.id.localeCompare(b.id));

  const totalNilai = data.reduce((t, o) => t + o.total, 0);
  const totalLunas = data.filter((o) => o.statusBayar === "Lunas").reduce((t, o) => t + o.total, 0);
  const totalBerat = Math.round(data.reduce((t, o) => t + o.berat, 0) * 10) / 10;
  const periode =
    dari || sampai ? `${dari ? formatTanggal(dari) : "Awal"} – ${sampai ? formatTanggal(sampai) : "Sekarang"}` : "Semua periode";

  const unduh = () => {
    if (data.length === 0) {
      toast.error("Tidak ada transaksi untuk diunduh.");
      return;
    }
    const csv = keCsv([
      ["ID Pesanan", "Pelanggan", "Layanan", "Berat (kg)", "Tanggal Masuk", "Estimasi Selesai", "Total (Rp)", "Status", "Pembayaran", "Metode"],
      ...data.map((o) => [
        o.id,
        o.namaPelanggan,
        o.namaLayanan,
        o.berat,
        o.tanggalMasuk,
        o.estimasiSelesai,
        o.total,
        o.status,
        o.statusBayar,
        o.metodeBayar ?? "",
      ]),
    ]);
    unduhBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "laporan-transaksi-laundryku.csv");
    toast.success("Laporan diunduh.");
  };

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul="Laporan Transaksi"
        deskripsi={`Periode: ${periode}`}
        aksi={
          <>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer /> Cetak
            </Button>
            <Button className="font-bold" onClick={unduh}>
              <Download /> Unduh CSV
            </Button>
          </>
        }
      />

      <div className="no-print grid gap-4 rounded-2xl border bg-card p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <div className="space-y-2">
          <Label htmlFor="dari">Dari tanggal</Label>
          <Input id="dari" type="date" value={dari} max={sampai || undefined} onChange={(e) => setDari(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sampai">Sampai tanggal</Label>
          <Input id="sampai" type="date" value={sampai} min={dari || undefined} onChange={(e) => setSampai(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="f-bayar">Status pembayaran</Label>
          <Select value={bayar} onValueChange={setBayar}>
            <SelectTrigger id="f-bayar" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua</SelectItem>
              <SelectItem value="Lunas">Lunas</SelectItem>
              <SelectItem value="Belum Bayar">Belum Bayar</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            setDari("");
            setSampai("");
            setBayar("semua");
          }}
        >
          Atur ulang
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard gelap label="Pendapatan diterima" nilai={formatRupiah(totalLunas)} keterangan="Dari pesanan lunas" ikon={Wallet} />
        <StatCard label="Belum dibayar" nilai={formatRupiah(totalNilai - totalLunas)} keterangan="Tagihan berjalan" ikon={WalletCards} />
        <StatCard label="Jumlah transaksi" nilai={String(data.length)} keterangan={periode} ikon={FileText} />
        <StatCard label="Total berat cucian" nilai={formatBerat(totalBerat)} keterangan="Seluruh pesanan di periode ini" ikon={Scale} />
      </div>

      <div className="rounded-2xl border bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Tanggal</TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Layanan</TableHead>
              <TableHead className="text-right">Berat</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Pembayaran</TableHead>
              <TableHead className="pr-5 text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  Tidak ada transaksi pada filter ini.
                </TableCell>
              </TableRow>
            ) : null}
            {data.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="whitespace-nowrap pl-5">{formatTanggal(o.tanggalMasuk)}</TableCell>
                <TableCell className="whitespace-nowrap font-semibold">{o.id}</TableCell>
                <TableCell className="whitespace-nowrap">{o.namaPelanggan}</TableCell>
                <TableCell className="whitespace-nowrap">{o.namaLayanan}</TableCell>
                <TableCell className="whitespace-nowrap text-right">{formatBerat(o.berat)}</TableCell>
                <TableCell><StatusBadge status={o.status} /></TableCell>
                <TableCell><BayarBadge status={o.statusBayar} /></TableCell>
                <TableCell className="whitespace-nowrap pr-5 text-right font-semibold">{formatRupiah(o.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          {data.length > 0 ? (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={7} className="pl-5 font-bold">
                  Total nilai transaksi
                </TableCell>
                <TableCell className="whitespace-nowrap pr-5 text-right text-base font-extrabold">
                  {formatRupiah(totalNilai)}
                </TableCell>
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>
    </div>
  );
}
