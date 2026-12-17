import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/daftar")({
  head: () => ({
    meta: [
      { title: "Daftar Akun — LaundryKu" },
      { name: "description", content: "Buat akun LaundryKu untuk memesan laundry dan memantau status cucian Anda." },
      { property: "og:title", content: "Daftar Akun — LaundryKu" },
      { property: "og:description", content: "Buat akun LaundryKu untuk memesan laundry secara online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HalamanDaftar,
});

const KOSONG = { nama: "", email: "", telepon: "", alamat: "", password: "", ulangi: "" };

function HalamanDaftar() {
  const { ready, user, register } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState(KOSONG);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) void navigate({ to: user.role === "admin" ? "/admin" : "/client", replace: true });
  }, [ready, user, navigate]);

  const isi = (k: keyof typeof KOSONG) => (e: { target: { value: string } }) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (f.nama.trim().length < 3) return setError("Nama lengkap minimal 3 karakter.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Format email tidak valid.");
    if (f.telepon.replace(/\D/g, "").length < 9) return setError("Nomor telepon tidak valid.");
    if (f.password.length < 6) return setError("Kata sandi minimal 6 karakter.");
    if (f.password !== f.ulangi) return setError("Konfirmasi kata sandi tidak sama.");
    const hasil = register({
      nama: f.nama,
      email: f.email,
      telepon: f.telepon,
      alamat: f.alamat,
      password: f.password,
    });
    if (!hasil.ok) return setError(hasil.error);
    setError("");
    toast.success("Akun berhasil dibuat. Selamat datang!");
    void navigate({ to: "/client" });
  };

  return (
    <AuthShell>
      <h1 className="text-3xl font-extrabold">Buat akun baru</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Masuk di sini
        </Link>
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="nama">Nama lengkap</Label>
          <Input id="nama" autoComplete="name" value={f.nama} onChange={isi("nama")} className="h-11" maxLength={80} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" value={f.email} onChange={isi("email")} className="h-11" maxLength={120} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telepon">Nomor telepon</Label>
            <Input id="telepon" type="tel" autoComplete="tel" value={f.telepon} onChange={isi("telepon")} className="h-11" maxLength={20} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="alamat">Alamat (opsional)</Label>
          <Input id="alamat" autoComplete="street-address" value={f.alamat} onChange={isi("alamat")} className="h-11" maxLength={160} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">Kata sandi</Label>
            <Input id="password" type="password" autoComplete="new-password" value={f.password} onChange={isi("password")} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ulangi">Ulangi kata sandi</Label>
            <Input id="ulangi" type="password" autoComplete="new-password" value={f.ulangi} onChange={isi("ulangi")} className="h-11" />
          </div>
        </div>
        {error ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="h-11 w-full text-base font-bold" disabled={!ready}>
          Daftar
        </Button>
      </form>
    </AuthShell>
  );
}
