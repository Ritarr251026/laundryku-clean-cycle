import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { inisial } from "@/lib/laundry";
import { useStore } from "@/lib/store";

const kelasTaut =
  "rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";
const kelasAktif = "bg-secondary text-foreground";

export function SiteHeader() {
  const { ready, user, logout } = useStore();
  const navigate = useNavigate();
  const [buka, setBuka] = useState(false);
  const client = user?.role === "client";

  const keluar = () => {
    logout();
    setBuka(false);
    toast.success("Anda telah keluar.");
    void navigate({ to: "/" });
  };

  const taut = (
    <>
      <Link to="/" className={kelasTaut} activeProps={{ className: kelasAktif }} activeOptions={{ exact: true }} onClick={() => setBuka(false)}>
        Beranda
      </Link>
      <Link to="/layanan" className={kelasTaut} activeProps={{ className: kelasAktif }} onClick={() => setBuka(false)}>
        Layanan
      </Link>
      {client ? (
        <>
          <Link to="/client" className={kelasTaut} activeProps={{ className: kelasAktif }} activeOptions={{ exact: true }} onClick={() => setBuka(false)}>
            Dashboard
          </Link>
          <Link to="/client/pesan" className={kelasTaut} activeProps={{ className: kelasAktif }} onClick={() => setBuka(false)}>
            Buat Pesanan
          </Link>
          <Link to="/client/riwayat" className={kelasTaut} activeProps={{ className: kelasAktif }} onClick={() => setBuka(false)}>
            Riwayat
          </Link>
        </>
      ) : null}
    </>
  );

  const akun = !ready ? (
    <span className="h-9 w-28 animate-pulse rounded-lg bg-muted" aria-hidden />
  ) : user ? (
    <>
      {user.role === "admin" ? (
        <Button asChild variant="secondary" onClick={() => setBuka(false)}>
          <Link to="/admin">
            <LayoutDashboard /> Dashboard Admin
          </Link>
        </Button>
      ) : (
        <span className="flex min-w-0 items-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {inisial(user.nama)}
          </span>
          <span className="max-w-32 truncate text-sm font-semibold">{user.nama}</span>
        </span>
      )}
      <Button variant="outline" onClick={keluar}>
        <LogOut /> Keluar
      </Button>
    </>
  ) : (
    <>
      <Button asChild variant="ghost" onClick={() => setBuka(false)}>
        <Link to="/login">Masuk</Link>
      </Button>
      <Button asChild onClick={() => setBuka(false)}>
        <Link to="/daftar">Daftar</Link>
      </Button>
    </>
  );

  return (
    <header className="no-print sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="LaundryKu, ke beranda">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {taut}
        </nav>
        <div className="hidden items-center gap-2 md:flex">{akun}</div>

        <Sheet open={buka} onOpenChange={setBuka}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Buka menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72" aria-describedby={undefined}>
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-4 flex flex-col gap-1 px-4" aria-label="Navigasi seluler">
              {taut}
            </nav>
            <div className="mt-6 flex flex-col gap-2 px-4">{akun}</div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo className="text-foreground" />
        <p>Sistem Informasi Manajemen Laundry Berbasis Web</p>
        <p>© 2026 LaundryKu</p>
      </div>
    </footer>
  );
}
