import { createFileRoute } from "@tanstack/react-router";
import { Clock, Pencil, Plus, Shirt, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { JudulHalaman, Kosong } from "@/components/bits";
import { IkonLayananView, LABEL_IKON } from "@/components/status";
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
import { Textarea } from "@/components/ui/textarea";
import { IKON_LAYANAN, formatRupiah, type IkonLayanan, type Layanan } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/layanan")({
  head: () => ({
    meta: [
      { title: "Kelola Layanan Laundry — LaundryKu" },
      { name: "description", content: "Tambah, edit, dan hapus jenis layanan laundry beserta harganya." },
      { property: "og:title", content: "Kelola Layanan Laundry — LaundryKu" },
      { property: "og:description", content: "Tambah, edit, dan hapus jenis layanan laundry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HalamanLayananAdmin,
});

type Data = { nama: string; harga: string; durasi: string; deskripsi: string; ikon: IkonLayanan };
const KOSONG: Data = { nama: "", harga: "", durasi: "2", deskripsi: "", ikon: "shirt" };
type Form = { buka: boolean; id: string | null; data: Data; error: string };

function HalamanLayananAdmin() {
  const { db, tambahLayanan, ubahLayanan, hapusLayanan } = useStore();
  const [form, setForm] = useState<Form>({ buka: false, id: null, data: KOSONG, error: "" });
  const [hapus, setHapus] = useState<Layanan | null>(null);

  const ubah = (bagian: Partial<Data>) =>
    setForm((f) => ({ ...f, error: "", data: { ...f.data, ...bagian } }));

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    const d = form.data;
    const harga = Number(d.harga);
    const durasi = Number(d.durasi);
    const gagal = (error: string) => setForm((f) => ({ ...f, error }));
    if (d.nama.trim().length < 3) return gagal("Nama layanan minimal 3 karakter.");
    if (!Number.isInteger(harga) || harga < 500 || harga > 1_000_000) {
      return gagal("Harga per kg harus angka bulat antara Rp500 dan Rp1.000.000.");
    }
    if (!Number.isInteger(durasi) || durasi < 1 || durasi > 14) {
      return gagal("Lama pengerjaan harus 1 sampai 14 hari.");
    }
    const data = { nama: d.nama, harga, durasiHari: durasi, deskripsi: d.deskripsi.trim(), ikon: d.ikon };
    const hasil = form.id ? ubahLayanan(form.id, data) : tambahLayanan(data);
    if (!hasil.ok) return gagal(hasil.error);
    toast.success(form.id ? "Layanan diperbarui." : "Layanan baru ditambahkan.");
    setForm({ buka: false, id: null, data: KOSONG, error: "" });
  };

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul="Jenis Layanan Laundry"
        deskripsi="Harga yang diubah berlaku untuk pesanan baru. Pesanan lama tetap memakai harga saat dipesan."
        aksi={
          <Button className="font-bold" onClick={() => setForm({ buka: true, id: null, data: KOSONG, error: "" })}>
            <Plus /> Tambah Layanan
          </Button>
        }
      />

      {db.services.length === 0 ? (
        <Kosong ikon={Shirt} judul="Belum ada layanan" deskripsi="Tambahkan layanan agar pelanggan bisa memesan." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {db.services.map((l) => (
            <article key={l.id} className="flex flex-col rounded-2xl border bg-card p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <IkonLayananView ikon={l.ikon} className="size-5" />
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${l.nama}`}
                    onClick={() =>
                      setForm({
                        buka: true,
                        id: l.id,
                        data: { nama: l.nama, harga: String(l.harga), durasi: String(l.durasiHari), deskripsi: l.deskripsi, ikon: l.ikon },
                        error: "",
                      })
                    }
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    aria-label={`Hapus ${l.nama}`}
                    onClick={() => setHapus(l)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <h2 className="mt-4 text-lg font-bold">{l.nama}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{l.deskripsi || "Tanpa deskripsi."}</p>
              <div className="mt-4 flex items-end justify-between gap-3 border-t pt-4">
                <p className="text-xl font-extrabold">
                  {formatRupiah(l.harga)}
                  <span className="text-sm font-medium text-muted-foreground">/kg</span>
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden /> {l.durasiHari} hari
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={form.buka} onOpenChange={(buka) => setForm((f) => ({ ...f, buka }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Layanan" : "Tambah Layanan"}</DialogTitle>
            <DialogDescription>Atur nama, harga per kg, dan lama pengerjaan.</DialogDescription>
          </DialogHeader>
          <form onSubmit={simpan} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="l-nama">Nama layanan</Label>
              <Input id="l-nama" value={form.data.nama} onChange={(e) => ubah({ nama: e.target.value })} maxLength={50} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="l-harga">Harga per kg (Rp)</Label>
                <Input
                  id="l-harga"
                  inputMode="numeric"
                  value={form.data.harga}
                  onChange={(e) => ubah({ harga: e.target.value.replace(/\D/g, "") })}
                  placeholder="7000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-durasi">Lama pengerjaan (hari)</Label>
                <Input
                  id="l-durasi"
                  inputMode="numeric"
                  value={form.data.durasi}
                  onChange={(e) => ubah({ durasi: e.target.value.replace(/\D/g, "") })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-ikon">Ikon</Label>
              <Select value={form.data.ikon} onValueChange={(v) => ubah({ ikon: IKON_LAYANAN.find((i) => i === v) ?? "shirt" })}>
                <SelectTrigger id="l-ikon" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {IKON_LAYANAN.map((i) => (
                    <SelectItem key={i} value={i}>
                      <span className="flex items-center gap-2">
                        <IkonLayananView ikon={i} className="size-4" /> {LABEL_IKON[i]}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-deskripsi">Deskripsi</Label>
              <Textarea id="l-deskripsi" rows={3} value={form.data.deskripsi} onChange={(e) => ubah({ deskripsi: e.target.value })} maxLength={200} />
            </div>
            {form.error ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {form.error}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setForm((f) => ({ ...f, buka: false }))}>
                Batal
              </Button>
              <Button type="submit" className="font-bold">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={hapus !== null} onOpenChange={(b) => (b ? null : setHapus(null))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus layanan {hapus?.nama}?</AlertDialogTitle>
            <AlertDialogDescription>
              Layanan tidak akan bisa dipilih lagi untuk pesanan baru. Pesanan lama tidak berubah.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (hapus) {
                  hapusLayanan(hapus.id);
                  toast.success("Layanan dihapus.");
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
