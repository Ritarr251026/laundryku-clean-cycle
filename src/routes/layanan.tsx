import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, Clock } from "lucide-react";
import { useState } from "react";

import bannerAsset from "@/assets/laundry-setrika.jpg.asset.json";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { IkonLayananView } from "@/components/status";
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
import { formatRupiah, hitungTotal } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/layanan")({
  head: () => ({
    meta: [
      { title: "Daftar Layanan & Harga Laundry — LaundryKu" },
      {
        name: "description",
        content:
          "Daftar layanan LaundryKu: Cuci Kering Rp5.000/kg, Cuci Setrika Rp7.000/kg, Cuci Komplit Rp10.000/kg, Setrika Saja Rp5.000/kg, dan Laundry Express Rp15.000/kg.",
      },
      { property: "og:title", content: "Daftar Layanan & Harga Laundry — LaundryKu" },
      {
        property: "og:description",
        content: "Lihat semua layanan laundry kiloan beserta harga per kg dan simulasi biayanya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HalamanLayanan,
});

function HalamanLayanan() {
  const { db, user } = useStore();
  const [layananId, setLayananId] = useState("");
  const [berat, setBerat] = useState("3");
  const admin = user?.role === "admin";

  const terpilih = db.services.find((l) => l.id === layananId) ?? db.services[0];
  const total = terpilih ? hitungTotal(terpilih.harga, Number(berat.replace(",", "."))) : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-sky-fade">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_24rem]">
            <div>
              <p className="text-sm font-bold text-ring">Layanan & harga</p>
              <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Daftar Layanan Laundry</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Semua harga dihitung per kilogram. Pilih layanan yang paling sesuai, lalu buat
                pesanan Anda secara online.
              </p>
            </div>
            <img
              src={bannerAsset.url}
              alt="Kemeja biru muda disetrika uap dengan deretan kemeja rapi di gantungan"
              width={1472}
              height={1104}
              fetchPriority="high"
              className="aspect-16/9 w-full rounded-2xl object-cover shadow-lift md:aspect-4/3"
            />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            {db.services.length === 0 ? (
              <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground sm:col-span-2">
                Belum ada layanan yang tersedia saat ini.
              </p>
            ) : null}
            {db.services.map((l) => (
              <article key={l.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                    <IkonLayananView ikon={l.ikon} className="size-5" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                    <Clock className="size-3.5" aria-hidden /> Selesai {l.durasiHari} hari
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold">{l.nama}</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{l.deskripsi}</p>
                <div className="mt-5 flex items-end justify-between gap-3">
                  <p className="text-2xl font-extrabold">
                    {formatRupiah(l.harga)}
                    <span className="text-sm font-medium text-muted-foreground">/kg</span>
                  </p>
                  {admin ? null : (
                    <Button asChild size="sm">
                      <Link to="/client/pesan" search={{ layanan: l.id }} aria-label={`Pesan ${l.nama}`}>
                        Pesan <ArrowRight />
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-2xl bg-hero p-6 text-primary-foreground shadow-lift lg:sticky lg:top-24">
            <div className="flex items-center gap-2">
              <Calculator className="size-5 text-sky" aria-hidden />
              <h2 className="text-lg font-bold">Simulasi Biaya</h2>
            </div>
            <p className="mt-1 text-sm text-primary-foreground/75">
              Perkirakan biaya sebelum memesan.
            </p>
            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sim-layanan" className="text-primary-foreground">
                  Jenis layanan
                </Label>
                <Select value={terpilih?.id ?? ""} onValueChange={setLayananId}>
                  <SelectTrigger id="sim-layanan" className="h-11 w-full bg-card text-card-foreground">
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
                <Label htmlFor="sim-berat" className="text-primary-foreground">
                  Berat cucian (kg)
                </Label>
                <Input
                  id="sim-berat"
                  inputMode="decimal"
                  value={berat}
                  onChange={(e) => setBerat(e.target.value)}
                  className="h-11 bg-card text-card-foreground"
                />
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-primary-foreground/10 p-4">
              <p className="text-xs text-primary-foreground/75">Perkiraan total</p>
              <p className="mt-1 text-3xl font-extrabold" data-testid="simulasi-total">
                {formatRupiah(total)}
              </p>
            </div>
            {admin ? null : (
              <Button asChild className="mt-5 h-11 w-full bg-sky font-bold text-navy hover:bg-sky/90">
                <Link to="/client/pesan" search={terpilih ? { layanan: terpilih.id } : {}}>
                  Buat Pesanan <ArrowRight />
                </Link>
              </Button>
            )}
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
