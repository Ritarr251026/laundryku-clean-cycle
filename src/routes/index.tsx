import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  ClipboardList,
  PackageCheck,
  Scale,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";

import heroAsset from "@/assets/laundry-hero.jpg.asset.json";
import lipatAsset from "@/assets/laundry-lipat.jpg.asset.json";
import mesinAsset from "@/assets/laundry-mesin.jpg.asset.json";
import serahAsset from "@/assets/laundry-serah.jpg.asset.json";
import setrikaAsset from "@/assets/laundry-setrika.jpg.asset.json";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { IkonLayananView, ProgressPesanan } from "@/components/status";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LaundryKu — Laundry Kiloan Bersih, Wangi, Tepat Waktu" },
      {
        name: "description",
        content:
          "Pesan laundry kiloan secara online di LaundryKu. Lihat harga layanan, hitung biaya otomatis, dan pantau status cucian Anda kapan saja.",
      },
      { property: "og:title", content: "LaundryKu — Laundry Kiloan Bersih, Wangi, Tepat Waktu" },
      {
        property: "og:description",
        content: "Pesan laundry online, hitung biaya otomatis, dan pantau status cucian Anda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Beranda,
});

const LANGKAH = [
  { ikon: ClipboardList, judul: "Buat pesanan", teks: "Pilih layanan dan masukkan berat cucian. Total biaya langsung terhitung." },
  { ikon: Truck, judul: "Antar cucian", teks: "Bawa cucian ke outlet kami dan tunjukkan nomor pesanan Anda." },
  { ikon: Smartphone, judul: "Pantau status", teks: "Lihat perkembangan cucian dari Menunggu hingga Siap Diambil." },
  { ikon: PackageCheck, judul: "Ambil & selesai", teks: "Cucian bersih, wangi, dan rapi siap Anda bawa pulang." },
];

const GALERI = [
  {
    src: mesinAsset.url,
    alt: "Pakaian biru dan putih berputar di dalam mesin cuci berbusa",
    judul: "Dicuci dengan mesin modern",
    teks: "Deterjen lembut dan air bersih untuk setiap muatan.",
  },
  {
    src: setrikaAsset.url,
    alt: "Kemeja biru muda sedang disetrika dengan setrika uap",
    judul: "Disetrika uap sampai licin",
    teks: "Kemeja dan pakaian kerja rapi tanpa kusut.",
  },
  {
    src: lipatAsset.url,
    alt: "Petugas melipat kemeja bersih dengan rapi di atas meja",
    judul: "Dilipat rapi satu per satu",
    teks: "Setiap pakaian dilipat dan dikemas dengan teliti.",
  },
  {
    src: serahAsset.url,
    alt: "Petugas laundry menyerahkan bungkusan pakaian bersih kepada pelanggan",
    judul: "Siap diambil tepat waktu",
    teks: "Pelayanan ramah saat Anda mengambil cucian.",
  },
];

const KEUNGGULAN = [
  { ikon: Clock, judul: "Tepat waktu", teks: "Estimasi selesai jelas sejak pesanan dibuat." },
  { ikon: Scale, judul: "Harga transparan", teks: "Dihitung per kilogram, tanpa biaya tersembunyi." },
  { ikon: ShieldCheck, judul: "Aman & terjaga", teks: "Setiap pesanan dicatat dan ditangani terpisah." },
];

function Beranda() {
  const { db, user } = useStore();
  const tujuanUtama = user?.role === "admin" ? "/admin" : "/client/pesan";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-hero text-primary-foreground">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/12 px-3 py-1 text-xs font-semibold ring-1 ring-inset ring-primary-foreground/20">
                <BadgeCheck className="size-4 text-sky" aria-hidden /> Laundry kiloan terpercaya
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl">
                Cucian bersih dan wangi, <span className="text-sky">tanpa repot.</span>
              </h1>
              <p className="mt-5 max-w-md text-base text-primary-foreground/80 sm:text-lg">
                Pesan laundry secara online, lihat total biaya secara otomatis, dan pantau status
                cucian Anda kapan saja lewat LaundryKu.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 bg-sky px-6 text-base font-bold text-navy hover:bg-sky/90">
                  <Link to={tujuanUtama}>
                    {user?.role === "admin" ? "Buka Dashboard" : "Pesan Sekarang"} <ArrowRight />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 border-primary-foreground/30 bg-transparent px-6 text-base font-bold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Link to="/layanan">Lihat Layanan</Link>
                </Button>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
                {[
                  ["Mulai", "Rp5.000/kg"],
                  ["Tercepat", "1 hari"],
                  ["Layanan", `${db.services.length} pilihan`],
                ].map(([l, n]) => (
                  <div key={l}>
                    <dt className="text-xs text-primary-foreground/70">{l}</dt>
                    <dd className="mt-1 text-lg font-extrabold">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative">
              <img
                src={heroAsset.url}
                alt="Outlet laundry modern dengan deretan mesin cuci dan tumpukan pakaian bersih terlipat rapi"
                width={1472}
                height={1104}
                fetchPriority="high"
                className="aspect-4/3 w-full rounded-3xl object-cover shadow-lift ring-1 ring-primary-foreground/20"
              />
              <div className="absolute -bottom-5 left-4 right-4 rounded-2xl bg-card p-4 text-card-foreground shadow-lift sm:left-auto sm:right-4 sm:w-[26rem]">
                <p className="mb-3 text-xs font-semibold text-muted-foreground">Contoh pelacakan pesanan</p>
                <ProgressPesanan status="Sedang Dikeringkan" />
              </div>
            </div>
          </div>
          <div className="h-10 md:h-6" />
        </section>

        {/* Keunggulan */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {KEUNGGULAN.map((k) => (
              <div key={k.judul} className="flex gap-4 rounded-2xl border bg-card p-5 shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <k.ikon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-bold">{k.judul}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{k.teks}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Galeri */}
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <p className="text-sm font-bold text-ring">Di balik layanan kami</p>
          <h2 className="mt-1 text-3xl font-extrabold">Cucian Anda ditangani sepenuh hati</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GALERI.map((g) => (
              <figure key={g.judul} className="group overflow-hidden rounded-2xl border bg-card shadow-soft">
                <div className="aspect-4/3 overflow-hidden">
                  <img
                    src={g.src}
                    alt={g.alt}
                    width={1472}
                    height={1104}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="font-bold">{g.judul}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{g.teks}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Layanan */}
        <section className="bg-sky-fade">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold text-ring">Layanan kami</p>
                <h2 className="mt-1 text-3xl font-extrabold">Pilih layanan sesuai kebutuhan</h2>
              </div>
              <Button asChild variant="outline">
                <Link to="/layanan">
                  Semua layanan & harga <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {db.services.slice(0, 6).map((l) => (
                <Link
                  key={l.id}
                  to="/layanan"
                  className="group rounded-2xl border bg-card p-5 shadow-soft transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <IkonLayananView ikon={l.ikon} className="size-5" />
                    </span>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                      {l.durasiHari} hari
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{l.nama}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{l.deskripsi}</p>
                  <p className="mt-4 text-xl font-extrabold">
                    {formatRupiah(l.harga)}
                    <span className="text-sm font-medium text-muted-foreground">/kg</span>
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Cara kerja */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-sm font-bold text-ring">Cara kerja</p>
          <h2 className="mt-1 text-3xl font-extrabold">Empat langkah mudah</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((s, i) => (
              <li key={s.judul} className="rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                    <s.ikon className="size-5" aria-hidden />
                  </span>
                  <span className="text-3xl font-extrabold text-border">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-bold">{s.judul}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.teks}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Ajakan */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-hero p-8 text-primary-foreground shadow-lift sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Siap mencuci tanpa repot?</h2>
              <p className="mt-2 text-primary-foreground/80">
                Daftar gratis dan buat pesanan pertama Anda dalam hitungan menit.
              </p>
            </div>
            <Button asChild size="lg" className="h-12 shrink-0 bg-sky px-6 text-base font-bold text-navy hover:bg-sky/90">
              <Link to={user ? tujuanUtama : "/daftar"}>
                {user ? "Lanjutkan" : "Daftar Sekarang"} <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
