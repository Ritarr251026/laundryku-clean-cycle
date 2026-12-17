import { createFileRoute, Link } from "@tanstack/react-router";
import { History, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { JudulHalaman, Kosong } from "@/components/bits";
import { KartuPesanan } from "@/components/kartu-pesanan";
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
import { STATUS_PESANAN, type StatusPesanan } from "@/lib/laundry";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/client/riwayat")({
  validateSearch: (search: Record<string, unknown>): { status?: string } => {
    const v = search["status"];
    return typeof v === "string" && v ? { status: v } : {};
  },
  head: () => ({
    meta: [
      { title: "Riwayat Pesanan — LaundryKu" },
      { name: "description", content: "Lihat riwayat pesanan dan status cucian Anda di LaundryKu." },
      { property: "og:title", content: "Riwayat Pesanan — LaundryKu" },
      { property: "og:description", content: "Lihat riwayat pesanan dan status cucian Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RiwayatPesanan,
});

function RiwayatPesanan() {
  const { db, user, hapusPesanan } = useStore();
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  if (!user) return null;

  const saring = STATUS_PESANAN.find((s) => s === status);
  const milik = db.orders.filter((o) => o.pelangganId === user.id).sort((a, b) => b.id.localeCompare(a.id));
  const tampil = saring ? milik.filter((o) => o.status === saring) : milik;

  const pilih = (s: StatusPesanan | null) =>
    void navigate({ to: ".", search: s ? { status: s } : {}, replace: true });

  const chip = (label: string, nilai: StatusPesanan | null, jumlah: number) => {
    const aktif = (saring ?? null) === nilai;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={aktif}
        onClick={() => pilih(nilai)}
        className={cn(
          "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
          aktif ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-secondary",
        )}
      >
        {label} <span className="opacity-70">({jumlah})</span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <JudulHalaman
        judul="Riwayat Pesanan"
        deskripsi="Semua pesanan Anda beserta status cucian terbaru."
        aksi={
          <Button asChild className="font-bold">
            <Link to="/client/pesan">
              <Plus /> Buat Pesanan
            </Link>
          </Button>
        }
      />

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {chip("Semua", null, milik.length)}
        {STATUS_PESANAN.map((s) => chip(s, s, milik.filter((o) => o.status === s).length))}
      </div>

      {tampil.length === 0 ? (
        <Kosong
          ikon={History}
          judul={milik.length === 0 ? "Belum ada pesanan" : "Tidak ada pesanan dengan status ini"}
          deskripsi={
            milik.length === 0
              ? "Pesanan yang Anda buat akan muncul di sini."
              : "Coba pilih status lain untuk melihat pesanan Anda."
          }
          aksi={
            milik.length === 0 ? (
              <Button asChild>
                <Link to="/client/pesan">
                  <Plus /> Buat Pesanan
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {tampil.map((o) => (
            <KartuPesanan
              key={o.id}
              pesanan={o}
              aksi={
                o.status === "Menunggu" && o.statusBayar === "Belum Bayar" ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                        <X /> Batalkan pesanan
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Batalkan pesanan {o.id}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Pesanan {o.namaLayanan} akan dihapus dan tidak bisa dikembalikan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Kembali</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            hapusPesanan(o.id);
                            toast.success(`Pesanan ${o.id} dibatalkan.`);
                          }}
                        >
                          Ya, batalkan
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
