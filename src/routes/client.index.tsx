import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Loader, PackageCheck, Plus, Wallet, WashingMachine } from "lucide-react";

import { JudulHalaman, Kosong, StatCard } from "@/components/bits";
import { KartuPesanan } from "@/components/kartu-pesanan";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/client/")({
  head: () => ({
    meta: [
      { title: "Dashboard Client — LaundryKu" },
      { name: "description", content: "Ringkasan pesanan dan status cucian Anda di LaundryKu." },
      { property: "og:title", content: "Dashboard Client — LaundryKu" },
      { property: "og:description", content: "Ringkasan pesanan dan status cucian Anda di LaundryKu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardClient,
});

function DashboardClient() {
  const { db, user } = useStore();
  if (!user) return null;

  const milik = db.orders.filter((o) => o.pelangganId === user.id).sort((a, b) => b.id.localeCompare(a.id));
  const aktif = milik.filter((o) => o.status !== "Selesai");
  const siap = milik.filter((o) => o.status === "Siap Diambil").length;
  const tagihan = milik.filter((o) => o.statusBayar === "Belum Bayar").reduce((t, o) => t + o.total, 0);

  return (
    <div className="space-y-8">
      <JudulHalaman
        judul={`Halo, ${user.nama.split(" ")[0] ?? user.nama}!`}
        deskripsi="Berikut ringkasan cucian Anda hari ini."
        aksi={
          <Button asChild size="lg" className="font-bold">
            <Link to="/client/pesan">
              <Plus /> Buat Pesanan
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard gelap label="Cucian aktif" nilai={String(aktif.length)} keterangan="Sedang dikerjakan" ikon={Loader} />
        <StatCard label="Siap diambil" nilai={String(siap)} keterangan="Bisa diambil di outlet" ikon={PackageCheck} />
        <StatCard label="Total pesanan" nilai={String(milik.length)} keterangan="Sejak bergabung" ikon={ClipboardList} />
        <StatCard label="Belum dibayar" nilai={formatRupiah(tagihan)} keterangan="Bayar saat ambil cucian" ikon={Wallet} />
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Status cucian saat ini</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/client/riwayat">
              Lihat riwayat <ArrowRight />
            </Link>
          </Button>
        </div>
        {aktif.length === 0 ? (
          <Kosong
            ikon={WashingMachine}
            judul="Tidak ada cucian aktif"
            deskripsi="Buat pesanan baru dan pantau prosesnya di sini."
            aksi={
              <Button asChild>
                <Link to="/client/pesan">
                  <Plus /> Buat Pesanan
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {aktif.map((o) => (
              <KartuPesanan key={o.id} pesanan={o} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
