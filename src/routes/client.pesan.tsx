import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarClock, Check, Minus, Plus, ReceiptText } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { JudulHalaman } from "@/components/bits";
import { IkonLayananView } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BERAT_MAX,
  BERAT_MIN,
  formatBerat,
  formatRupiah,
  formatTanggal,
  hariIni,
  hitungEstimasi,
  hitungTotal,
  validasiBerat,
} from "@/lib/laundry";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/client/pesan")({
  validateSearch: (search: Record<string, unknown>): { layanan?: string } => {
    const v = search["layanan"];
    return typeof v === "string" && v ? { layanan: v } : {};
  },
  head: () => ({
    meta: [
      { title: "Form Pemesanan Laundry — LaundryKu" },
      { name: "description", content: "Pilih layanan, masukkan berat cucian, dan lihat total biaya secara otomatis." },
      { property: "og:title", content: "Form Pemesanan Laundry — LaundryKu" },
      { property: "og:description", content: "Pilih layanan, masukkan berat cucian, dan lihat total biaya otomatis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FormPemesanan,
});

function FormPemesanan() {
  const { db, user, buatPesanan } = useStore();
  const { layanan: layananAwal } = Route.useSearch();
  const navigate = useNavigate();

  const [layananId, setLayananId] = useState(
    () => db.services.find((l) => l.id === layananAwal)?.id ?? "",
  );
  const [beratTeks, setBeratTeks] = useState("3");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");

  const layanan = db.services.find((l) => l.id === layananId);
  const berat = Number(beratTeks.replace(",", "."));
  const errorBerat = beratTeks.trim() === "" ? "Masukkan berat cucian dalam kg." : validasiBerat(berat);
  const total = layanan && !errorBerat ? hitungTotal(layanan.harga, berat) : 0;
  const masuk = hariIni();

  const geser = (selisih: number) => {
    const dasar = Number.isFinite(berat) ? berat : 0;
    const baru = Math.min(BERAT_MAX, Math.max(BERAT_MIN, Math.round((dasar + selisih) * 2) / 2));
    setBeratTeks(String(baru));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!layanan) return setError("Pilih jenis layanan terlebih dahulu.");
    if (errorBerat) return setError(errorBerat);
    const hasil = buatPesanan({ pelangganId: user.id, layananId: layanan.id, berat, catatan });
    if (!hasil.ok) return setError(hasil.error);
    toast.success(`Pesanan ${hasil.data.id} berhasil dibuat.`);
    void navigate({ to: "/client/riwayat" });
  };

  return (
    <div className="space-y-8">
      <JudulHalaman
        judul="Buat Pesanan Laundry"
        deskripsi="Pilih layanan dan masukkan berat cucian. Total biaya dihitung otomatis."
      />

      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" noValidate>
        <div className="space-y-6">
          <fieldset className="rounded-2xl border bg-card p-5 shadow-soft">
            <legend className="px-1 text-base font-bold">1. Pilih jenis layanan</legend>
            {db.services.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada layanan yang tersedia.
              </p>
            ) : (
              <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Jenis layanan">
                {db.services.map((l) => {
                  const aktif = l.id === layananId;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      onClick={() => {
                        setLayananId(l.id);
                        setError("");
                      }}
                      className={cn(
                        "relative flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                        aktif ? "border-primary bg-secondary" : "border-border hover:border-ring/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-lg",
                          aktif ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                        )}
                      >
                        <IkonLayananView ikon={l.ikon} className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold">{l.nama}</span>
                        <span className="block text-sm text-muted-foreground">
                          {formatRupiah(l.harga)}/kg · {l.durasiHari} hari
                        </span>
                      </span>
                      {aktif ? (
                        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" aria-hidden />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <Label htmlFor="berat" className="text-base font-bold">
              2. Berat cucian (kg)
            </Label>
            <div className="mt-3 flex max-w-xs items-center gap-2">
              <Button type="button" variant="outline" size="icon" className="size-11 shrink-0" onClick={() => geser(-0.5)} aria-label="Kurangi berat">
                <Minus />
              </Button>
              <Input
                id="berat"
                inputMode="decimal"
                value={beratTeks}
                onChange={(e) => {
                  setBeratTeks(e.target.value.replace(/[^\d.,]/g, ""));
                  setError("");
                }}
                aria-invalid={Boolean(errorBerat)}
                aria-describedby="berat-bantuan"
                className="h-11 text-center text-lg font-bold"
              />
              <Button type="button" variant="outline" size="icon" className="size-11 shrink-0" onClick={() => geser(0.5)} aria-label="Tambah berat">
                <Plus />
              </Button>
            </div>
            <p id="berat-bantuan" className={cn("mt-2 text-sm", errorBerat ? "font-medium text-destructive" : "text-muted-foreground")}>
              {errorBerat ?? `Minimal ${formatBerat(BERAT_MIN)}, maksimal ${formatBerat(BERAT_MAX)}. Berat akhir ditimbang ulang di outlet.`}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <Label htmlFor="catatan" className="text-base font-bold">
              3. Catatan (opsional)
            </Label>
            <Textarea
              id="catatan"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              maxLength={200}
              rows={3}
              placeholder="Contoh: pisahkan pakaian putih, jangan pakai pewangi."
              className="mt-3"
            />
          </div>
        </div>

        <aside className="h-fit rounded-2xl bg-hero p-6 text-primary-foreground shadow-lift lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <ReceiptText className="size-5 text-sky" aria-hidden />
            <h2 className="text-lg font-bold">Ringkasan Pesanan</h2>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-primary-foreground/75">Layanan</dt>
              <dd className="text-right font-semibold">{layanan?.nama ?? "Belum dipilih"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-primary-foreground/75">Harga per kg</dt>
              <dd className="font-semibold">{layanan ? formatRupiah(layanan.harga) : "-"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-primary-foreground/75">Berat</dt>
              <dd className="font-semibold">{errorBerat ? "-" : formatBerat(berat)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-primary-foreground/75">Tanggal masuk</dt>
              <dd className="font-semibold">{formatTanggal(masuk)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-primary-foreground/75">
                <CalendarClock className="size-4" aria-hidden /> Estimasi selesai
              </dt>
              <dd className="font-semibold">
                {layanan ? formatTanggal(hitungEstimasi(masuk, layanan.durasiHari)) : "-"}
              </dd>
            </div>
          </dl>
          <div className="mt-5 rounded-xl bg-primary-foreground/10 p-4">
            <p className="text-xs text-primary-foreground/75">Total biaya</p>
            <p className="mt-1 text-3xl font-extrabold" data-testid="total-biaya">
              {formatRupiah(total)}
            </p>
          </div>
          {error ? (
            <p role="alert" className="mt-4 rounded-lg bg-card px-3 py-2 text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="mt-5 h-12 w-full bg-sky text-base font-bold text-navy hover:bg-sky/90">
            Buat Pesanan
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
            <Link to="/client">Batal</Link>
          </Button>
        </aside>
      </form>
    </div>
  );
}
