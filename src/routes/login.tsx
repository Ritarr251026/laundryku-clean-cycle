import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldCheck, User } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AKUN_DEMO } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Masuk — LaundryKu" },
      { name: "description", content: "Masuk ke akun LaundryKu sebagai Admin atau Client." },
      { property: "og:title", content: "Masuk — LaundryKu" },
      { property: "og:description", content: "Masuk ke akun LaundryKu sebagai Admin atau Client." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HalamanLogin,
});

function HalamanLogin() {
  const { ready, user, login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) void navigate({ to: user.role === "admin" ? "/admin" : "/client", replace: true });
  }, [ready, user, navigate]);

  const masuk = (em: string, pw: string) => {
    if (!em.trim() || !pw) {
      setError("Isi email dan kata sandi terlebih dahulu.");
      return;
    }
    const hasil = login(em, pw);
    if (!hasil.ok) {
      setError(hasil.error);
      return;
    }
    setError("");
    toast.success(`Selamat datang, ${hasil.data.nama}!`);
    void navigate({ to: hasil.data.role === "admin" ? "/admin" : "/client" });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    masuk(email, password);
  };

  return (
    <AuthShell>
      <h1 className="text-3xl font-extrabold">Masuk ke akun Anda</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link to="/daftar" className="font-semibold text-primary underline-offset-4 hover:underline">
          Daftar di sini
        </Link>
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11"
          />
        </div>
        {error ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="h-11 w-full text-base font-bold" disabled={!ready}>
          Masuk
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border bg-secondary/50 p-4">
        <p className="text-sm font-bold">Akun demo</p>
        <p className="mt-1 text-xs text-muted-foreground">Klik untuk langsung masuk dan mencoba aplikasi.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            className="h-auto justify-start gap-3 bg-card py-3 text-left"
            disabled={!ready}
            onClick={() => masuk(AKUN_DEMO.admin.email, AKUN_DEMO.admin.password)}
          >
            <ShieldCheck className="text-primary" />
            <span className="min-w-0">
              <span className="block font-bold">Masuk sebagai Admin</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {AKUN_DEMO.admin.email} · {AKUN_DEMO.admin.password}
              </span>
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-auto justify-start gap-3 bg-card py-3 text-left"
            disabled={!ready}
            onClick={() => masuk(AKUN_DEMO.client.email, AKUN_DEMO.client.password)}
          >
            <User className="text-primary" />
            <span className="min-w-0">
              <span className="block font-bold">Masuk sebagai Client</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {AKUN_DEMO.client.email} · {AKUN_DEMO.client.password}
              </span>
            </span>
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
