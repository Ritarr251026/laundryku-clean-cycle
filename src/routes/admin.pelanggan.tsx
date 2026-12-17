import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { JudulHalaman, Kosong } from "@/components/bits";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatTanggal, inisial, type Pengguna } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/pelanggan")({
  head: () => ({
    meta: [
      { title: "Data Pelanggan — LaundryKu" },
      { name: "description", content: "Kelola data pelanggan LaundryKu." },
      { property: "og:title", content: "Data Pelanggan — LaundryKu" },
      { property: "og:description", content: "Kelola data pelanggan LaundryKu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HalamanPelanggan,
});

const KOSONG = { nama: "", email: "", telepon: "", alamat: "", password: "" };
type Form = { buka: boolean; id: string | null; data: typeof KOSONG; error: string };

function HalamanPelanggan() {
  const { db, tambahPelanggan, ubahPelanggan, hapusPelanggan } = useStore();
  const [cari, setCari] = useState("");
  const [form, setForm] = useState<Form>({ buka: false, id: null, data: KOSONG, error: "" });
  const [hapus, setHapus] = useState<Pengguna | null>(null);

  const kata = cari.trim().toLowerCase();
  const pelanggan = db.users
    .filter((u) => u.role === "client")
    .filter((u) => !kata || `${u.nama} ${u.email} ${u.telepon}`.toLowerCase().includes(kata));
  const total = db.users.filter((u) => u.role === "client").length;

  const isi = (k: keyof typeof KOSONG) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, error: "", data: { ...f.data, [k]: e.target.value } }));

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    const d = form.data;
    const gagal = (error: string) => setForm((f) => ({ ...f, error }));
    if (d.nama.trim().length < 3) return gagal("Nama minimal 3 karakter.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return gagal("Format email tidak valid.");
    if (d.telepon.replace(/\D/g, "").length < 9) return gagal("Nomor telepon tidak valid.");
    if (!form.id && d.password.length < 6) return gagal("Kata sandi minimal 6 karakter.");
    const hasil = form.id ? ubahPelanggan(form.id, d) : tambahPelanggan(d);
    if (!hasil.ok) return gagal(hasil.error);
    toast.success(form.id ? "Data pelanggan diperbarui." : "Pelanggan baru ditambahkan.");
    setForm({ buka: false, id: null, data: KOSONG, error: "" });
  };

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul="Data Pelanggan"
        deskripsi={`${total} pelanggan terdaftar.`}
        aksi={
          <Button className="font-bold" onClick={() => setForm({ buka: true, id: null, data: KOSONG, error: "" })}>
            <Plus /> Tambah Pelanggan
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama, email, atau telepon"
          aria-label="Cari pelanggan"
          className="h-10 bg-card pl-9"
        />
      </div>

      {pelanggan.length === 0 ? (
        <Kosong
          ikon={Users}
          judul={total === 0 ? "Belum ada pelanggan" : "Pelanggan tidak ditemukan"}
          deskripsi={total === 0 ? "Tambahkan pelanggan pertama Anda." : "Coba kata kunci lain."}
        />
      ) : (
        <div className="rounded-2xl border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Pelanggan</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Alamat</TableHead>
                <TableHead>Bergabung</TableHead>
                <TableHead className="text-right">Pesanan</TableHead>
                <TableHead className="pr-5 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pelanggan.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
                        {inisial(u.nama)}
                      </span>
                      <div className="min-w-0">
                        <p className="whitespace-nowrap font-semibold">{u.nama}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{u.telepon || "-"}</TableCell>
                  <TableCell className="min-w-48">{u.alamat || "-"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatTanggal(u.bergabung)}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {db.orders.filter((o) => o.pelangganId === u.id).length}
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${u.nama}`}
                        onClick={() =>
                          setForm({
                            buka: true,
                            id: u.id,
                            data: { nama: u.nama, email: u.email, telepon: u.telepon, alamat: u.alamat, password: "" },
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
                        aria-label={`Hapus ${u.nama}`}
                        onClick={() => setHapus(u)}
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
      )}

      <Dialog open={form.buka} onOpenChange={(buka) => setForm((f) => ({ ...f, buka }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Pelanggan" : "Tambah Pelanggan"}</DialogTitle>
            <DialogDescription>
              {form.id ? "Perbarui data pelanggan." : "Buat akun client baru untuk pelanggan."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={simpan} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="p-nama">Nama lengkap</Label>
              <Input id="p-nama" value={form.data.nama} onChange={isi("nama")} maxLength={80} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="p-email">Email</Label>
                <Input id="p-email" type="email" value={form.data.email} onChange={isi("email")} maxLength={120} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-telepon">Telepon</Label>
                <Input id="p-telepon" type="tel" value={form.data.telepon} onChange={isi("telepon")} maxLength={20} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-alamat">Alamat</Label>
              <Input id="p-alamat" value={form.data.alamat} onChange={isi("alamat")} maxLength={160} />
            </div>
            {form.id ? null : (
              <div className="space-y-2">
                <Label htmlFor="p-password">Kata sandi untuk login</Label>
                <Input id="p-password" type="text" value={form.data.password} onChange={isi("password")} maxLength={60} />
              </div>
            )}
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
            <AlertDialogTitle>Hapus pelanggan {hapus?.nama}?</AlertDialogTitle>
            <AlertDialogDescription>
              Akun pelanggan akan dihapus dan tidak bisa login lagi. Pesanan yang sudah tercatat
              tetap tersimpan di laporan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (hapus) {
                  hapusPelanggan(hapus.id);
                  toast.success("Pelanggan dihapus.");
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
