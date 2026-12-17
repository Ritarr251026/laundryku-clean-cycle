import { createFileRoute } from "@tanstack/react-router";
import { Banknote, ClipboardList, Eye, Plus, Search, Trash2, Undo2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { JudulHalaman, StatCard } from "@/components/bits";
import { BayarBadge, ProgressPesanan, StatusBadge } from "@/components/status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  METODE_BAYAR,
  STATUS_PESANAN,
  formatBerat,
  formatRupiah,
  formatTanggal,
  hitungTotal,
  validasiBerat,
  type MetodeBayar,
  type Pesanan,
} from "@/lib/laundry";
import { useStore } from "@/lib/store";

type Cari = { tab?: string; status?: string };

export const Route = createFileRoute("/admin/pesanan")({
  validateSearch: (search: Record<string, unknown>): Cari => {
    const hasil: Cari = {};
    const tab = search["tab"];
    const status = search["status"];
    if (typeof tab === "string" && tab) hasil.tab = tab;
    if (typeof status === "string" && status) hasil.status = status;
    return hasil;
  },
  head: () => ({
    meta: [
      { title: "Manajemen Pesanan & Pembayaran — LaundryKu" },
      { name: "description", content: "Kelola pesanan laundry, ubah status cucian, dan catat pembayaran." },
      { property: "og:title", content: "Manajemen Pesanan & Pembayaran — LaundryKu" },
      { property: "og:description", content: "Kelola pesanan laundry, ubah status cucian, dan catat pembayaran." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HalamanPesanan,
});

const BARU_KOSONG = { pelangganId: "", layananId: "", berat: "3", catatan: "", error: "" };

function HalamanPesanan() {
  const { db, ubahStatus, tandaiLunas, batalkanPembayaran, hapusPesanan, buatPesanan } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const tab = search.tab === "pembayaran" ? "pembayaran" : "pesanan";
  const saring = STATUS_PESANAN.find((s) => s === search.status);

  const [cari, setCari] = useState("");
  const [detail, setDetail] = useState<Pesanan | null>(null);
  const [hapus, setHapus] = useState<Pesanan | null>(null);
  const [bayar, setBayar] = useState<{ pesanan: Pesanan; metode: MetodeBayar } | null>(null);
  const [bukaBaru, setBukaBaru] = useState(false);
  const [baru, setBaru] = useState(BARU_KOSONG);

  const kata = cari.trim().toLowerCase();
  const semua = [...db.orders].sort((a, b) => b.id.localeCompare(a.id));
  const cocok = semua.filter(
    (o) => !kata || `${o.id} ${o.namaPelanggan} ${o.namaLayanan}`.toLowerCase().includes(kata),
  );
  const daftar = saring ? cocok.filter((o) => o.status === saring) : cocok;

  const lunas = db.orders.filter((o) => o.statusBayar === "Lunas");
  const belum = db.orders.filter((o) => o.statusBayar === "Belum Bayar");
  const jumlah = (arr: Pesanan[]) => arr.reduce((t, o) => t + o.total, 0);

  const pelanggan = db.users.filter((u) => u.role === "client");
  const layananBaru = db.services.find((l) => l.id === baru.layananId);
  const beratBaru = Number(baru.berat.replace(",", "."));
  const totalBaru = layananBaru && !validasiBerat(beratBaru) ? hitungTotal(layananBaru.harga, beratBaru) : 0;
  // Detail selalu menampilkan data terbaru (mis. setelah status diubah)
  const detailKini = detail ? (db.orders.find((o) => o.id === detail.id) ?? null) : null;

  const simpanBaru = (e: FormEvent) => {
    e.preventDefault();
    const gagal = (error: string) => setBaru((b) => ({ ...b, error }));
    if (!baru.pelangganId) return gagal("Pilih pelanggan.");
    if (!baru.layananId) return gagal("Pilih jenis layanan.");
    const salah = validasiBerat(beratBaru);
    if (salah) return gagal(salah);
    const hasil = buatPesanan({
      pelangganId: baru.pelangganId,
      layananId: baru.layananId,
      berat: beratBaru,
      catatan: baru.catatan,
    });
    if (!hasil.ok) return gagal(hasil.error);
    toast.success(`Pesanan ${hasil.data.id} ditambahkan.`);
    setBukaBaru(false);
    setBaru(BARU_KOSONG);
  };

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul="Pesanan & Pembayaran"
        deskripsi="Ubah status cucian dan catat pembayaran. Perubahan langsung terlihat oleh pelanggan."
        aksi={
          <Button className="font-bold" onClick={() => setBukaBaru(true)}>
            <Plus /> Tambah Pesanan
          </Button>
        }
      />

      <Tabs
        value={tab}
        onValueChange={(v) =>
          void navigate({
            to: ".",
            search: (prev) => (v === "pembayaran" ? { ...prev, tab: "pembayaran" } : { ...(prev.status ? { status: prev.status } : {}) }),
            replace: true,
          })
        }
      >
        <TabsList>
          <TabsTrigger value="pesanan">Pesanan</TabsTrigger>
          <TabsTrigger value="pembayaran">Pembayaran</TabsTrigger>
        </TabsList>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari ID, pelanggan, atau layanan"
              aria-label="Cari pesanan"
              className="h-10 bg-card pl-9"
            />
          </div>
          {tab === "pesanan" ? (
            <Select
              value={saring ?? "semua"}
              onValueChange={(v) =>
                void navigate({ to: ".", search: v === "semua" ? {} : { status: v }, replace: true })
              }
            >
              <SelectTrigger className="h-10 w-full bg-card sm:w-56" aria-label="Saring status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua status</SelectItem>
                {STATUS_PESANAN.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
        </div>

        <TabsContent value="pesanan" className="mt-4">
          <div className="rounded-2xl border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">ID</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead>Layanan</TableHead>
                  <TableHead className="text-right">Berat</TableHead>
                  <TableHead>Masuk</TableHead>
                  <TableHead>Estimasi</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status cucian</TableHead>
                  <TableHead className="pr-5 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-12 text-center text-muted-foreground">
                      <ClipboardList className="mx-auto mb-2 size-6" aria-hidden />
                      Tidak ada pesanan yang cocok.
                    </TableCell>
                  </TableRow>
                ) : null}
                {daftar.map((o) => (
                  <TableRow key={o.id} data-testid={`baris-${o.id}`}>
                    <TableCell className="whitespace-nowrap pl-5 font-semibold">{o.id}</TableCell>
                    <TableCell className="whitespace-nowrap">{o.namaPelanggan}</TableCell>
                    <TableCell className="whitespace-nowrap">{o.namaLayanan}</TableCell>
                    <TableCell className="whitespace-nowrap text-right">{formatBerat(o.berat)}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatTanggal(o.tanggalMasuk)}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatTanggal(o.estimasiSelesai)}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-semibold">{formatRupiah(o.total)}</TableCell>
                    <TableCell>
                      <Select
                        value={o.status}
                        onValueChange={(v) => {
                          const s = STATUS_PESANAN.find((x) => x === v);
                          if (!s || s === o.status) return;
                          ubahStatus(o.id, s);
                          toast.success(`Status ${o.id} diubah menjadi ${s}.`);
                        }}
                      >
                        <SelectTrigger className="h-9 w-44" aria-label={`Ubah status ${o.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_PESANAN.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Detail ${o.id}`} onClick={() => setDetail(o)}>
                          <Eye />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          aria-label={`Hapus ${o.id}`}
                          onClick={() => setHapus(o)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="pembayaran" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard gelap label="Sudah dibayar" nilai={formatRupiah(jumlah(lunas))} keterangan={`${lunas.length} pesanan lunas`} ikon={Banknote} />
            <StatCard label="Belum dibayar" nilai={formatRupiah(jumlah(belum))} keterangan={`${belum.length} pesanan menunggu pembayaran`} ikon={ClipboardList} />
          </div>
          <div className="rounded-2xl border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">ID</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Pembayaran</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Tanggal bayar</TableHead>
                  <TableHead className="pr-5 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cocok.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                      Tidak ada pesanan yang cocok.
                    </TableCell>
                  </TableRow>
                ) : null}
                {cocok.map((o) => (
                  <TableRow key={o.id} data-testid={`bayar-${o.id}`}>
                    <TableCell className="whitespace-nowrap pl-5 font-semibold">{o.id}</TableCell>
                    <TableCell className="whitespace-nowrap">{o.namaPelanggan}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-semibold">{formatRupiah(o.total)}</TableCell>
                    <TableCell><BayarBadge status={o.statusBayar} /></TableCell>
                    <TableCell className="whitespace-nowrap">{o.metodeBayar ?? "-"}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatTanggal(o.tanggalBayar)}</TableCell>
                    <TableCell className="pr-5 text-right">
                      {o.statusBayar === "Belum Bayar" ? (
                        <Button size="sm" onClick={() => setBayar({ pesanan: o, metode: "Tunai" })}>
                          <Banknote /> Tandai Lunas
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            batalkanPembayaran(o.id);
                            toast.success(`Pembayaran ${o.id} dibatalkan.`);
                          }}
                        >
                          <Undo2 /> Batalkan
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail */}
      <Dialog open={detailKini !== null} onOpenChange={(b) => (b ? null : setDetail(null))}>
        <DialogContent className="sm:max-w-xl">
          {detailKini ? (
            <>
              <DialogHeader>
                <DialogTitle>Pesanan {detailKini.id}</DialogTitle>
                <DialogDescription>
                  {detailKini.namaPelanggan} · {detailKini.namaLayanan}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={detailKini.status} />
                <BayarBadge status={detailKini.statusBayar} />
              </div>
              <ProgressPesanan status={detailKini.status} />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-sm">
                {[
                  ["Berat cucian", formatBerat(detailKini.berat)],
                  ["Harga per kg", formatRupiah(detailKini.hargaPerKg)],
                  ["Tanggal masuk", formatTanggal(detailKini.tanggalMasuk)],
                  ["Estimasi selesai", formatTanggal(detailKini.estimasiSelesai)],
                  ["Metode bayar", detailKini.metodeBayar ?? "-"],
                  ["Total harga", formatRupiah(detailKini.total)],
                ].map(([l, n]) => (
                  <div key={l}>
                    <dt className="text-xs text-muted-foreground">{l}</dt>
                    <dd className="font-semibold">{n}</dd>
                  </div>
                ))}
              </dl>
              {detailKini.catatan ? (
                <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                  Catatan: {detailKini.catatan}
                </p>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Tandai lunas */}
      <Dialog open={bayar !== null} onOpenChange={(b) => (b ? null : setBayar(null))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Catat pembayaran {bayar?.pesanan.id}</DialogTitle>
            <DialogDescription>
              {bayar?.pesanan.namaPelanggan} · {bayar ? formatRupiah(bayar.pesanan.total) : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="metode">Metode pembayaran</Label>
            <Select
              value={bayar?.metode ?? "Tunai"}
              onValueChange={(v) => {
                const m = METODE_BAYAR.find((x) => x === v);
                if (m) setBayar((b) => (b ? { ...b, metode: m } : b));
              }}
            >
              <SelectTrigger id="metode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METODE_BAYAR.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBayar(null)}>
              Batal
            </Button>
            <Button
              className="font-bold"
              onClick={() => {
                if (bayar) {
                  tandaiLunas(bayar.pesanan.id, bayar.metode);
                  toast.success(`Pesanan ${bayar.pesanan.id} ditandai lunas.`);
                }
                setBayar(null);
              }}
            >
              Simpan Pembayaran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tambah pesanan */}
      <Dialog open={bukaBaru} onOpenChange={setBukaBaru}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pesanan</DialogTitle>
            <DialogDescription>Catat pesanan untuk pelanggan yang datang langsung.</DialogDescription>
          </DialogHeader>
          <form onSubmit={simpanBaru} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="b-pelanggan">Pelanggan</Label>
              <Select value={baru.pelangganId} onValueChange={(v) => setBaru((b) => ({ ...b, pelangganId: v, error: "" }))}>
                <SelectTrigger id="b-pelanggan" className="w-full">
                  <SelectValue placeholder="Pilih pelanggan" />
                </SelectTrigger>
                <SelectContent>
                  {pelanggan.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
              <div className="space-y-2">
                <Label htmlFor="b-layanan">Jenis layanan</Label>
                <Select value={baru.layananId} onValueChange={(v) => setBaru((b) => ({ ...b, layananId: v, error: "" }))}>
                  <SelectTrigger id="b-layanan" className="w-full">
                    <SelectValue placeholder="Pilih layanan" />
                  </SelectTrigger>
                  <SelectContent>
                    {db.services.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.nama} — {formatRupiah(l.harga)}/kg
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="b-berat">Berat (kg)</Label>
                <Input
                  id="b-berat"
                  inputMode="decimal"
                  value={baru.berat}
                  onChange={(e) => setBaru((b) => ({ ...b, berat: e.target.value.replace(/[^\d.,]/g, ""), error: "" }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-catatan">Catatan (opsional)</Label>
              <Textarea id="b-catatan" rows={2} maxLength={200} value={baru.catatan} onChange={(e) => setBaru((b) => ({ ...b, catatan: e.target.value }))} />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
              <span className="text-sm font-medium">Total biaya</span>
              <span className="text-xl font-extrabold">{formatRupiah(totalBaru)}</span>
            </div>
            {baru.error ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {baru.error}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBukaBaru(false)}>
                Batal
              </Button>
              <Button type="submit" className="font-bold">Simpan Pesanan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Hapus */}
      <AlertDialog open={hapus !== null} onOpenChange={(b) => (b ? null : setHapus(null))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus pesanan {hapus?.id}?</AlertDialogTitle>
            <AlertDialogDescription>
              Pesanan milik {hapus?.namaPelanggan} akan dihapus dari daftar dan laporan. Tindakan ini
              tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (hapus) {
                  hapusPesanan(hapus.id);
                  toast.success(`Pesanan ${hapus.id} dihapus.`);
                }
                setHapus(null);
              }}
            >
              Ya, hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
