// Model data, aturan hitung, dan data contoh LaundryKu. Aman dipakai di server maupun browser.

export const STATUS_PESANAN = [
  "Menunggu",
  "Diproses",
  "Sedang Dikeringkan",
  "Siap Diambil",
  "Selesai",
] as const;
export type StatusPesanan = (typeof STATUS_PESANAN)[number];

export const METODE_BAYAR = ["Tunai", "Transfer Bank", "QRIS", "E-Wallet"] as const;
export type MetodeBayar = (typeof METODE_BAYAR)[number];

export type StatusBayar = "Belum Bayar" | "Lunas";
export type Role = "admin" | "client";

export const IKON_LAYANAN = ["wind", "shirt", "sparkles", "iron", "zap", "droplets"] as const;
export type IkonLayanan = (typeof IKON_LAYANAN)[number];

export type Pengguna = {
  id: string;
  nama: string;
  email: string;
  password: string;
  telepon: string;
  alamat: string;
  role: Role;
  bergabung: string;
};

export type Layanan = {
  id: string;
  nama: string;
  harga: number;
  deskripsi: string;
  durasiHari: number;
  ikon: IkonLayanan;
};

export type Pesanan = {
  id: string;
  pelangganId: string;
  namaPelanggan: string;
  layananId: string;
  namaLayanan: string;
  hargaPerKg: number;
  berat: number;
  tanggalMasuk: string;
  estimasiSelesai: string;
  total: number;
  status: StatusPesanan;
  statusBayar: StatusBayar;
  metodeBayar: MetodeBayar | null;
  tanggalBayar: string | null;
  catatan: string;
};

export type Database = {
  users: Pengguna[];
  services: Layanan[];
  orders: Pesanan[];
};

export const BERAT_MIN = 0.5;
export const BERAT_MAX = 100;

/** Total biaya = harga per kg x berat (kg), dibulatkan ke rupiah. */
export function hitungTotal(hargaPerKg: number, beratKg: number): number {
  if (!Number.isFinite(hargaPerKg) || !Number.isFinite(beratKg)) return 0;
  if (hargaPerKg <= 0 || beratKg <= 0) return 0;
  return Math.round(hargaPerKg * beratKg);
}

/** Estimasi selesai = tanggal masuk + lama pengerjaan layanan (hari). */
export function hitungEstimasi(tanggalMasuk: string, durasiHari: number): string {
  const [y, m, d] = tanggalMasuk.split("-").map(Number);
  const tgl = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  tgl.setUTCDate(tgl.getUTCDate() + Math.max(0, Math.round(durasiHari)));
  return tgl.toISOString().slice(0, 10);
}

export function validasiBerat(berat: number): string | null {
  if (!Number.isFinite(berat)) return "Masukkan berat cucian dalam kg.";
  if (berat < BERAT_MIN) return `Berat minimal ${formatBerat(BERAT_MIN)}.`;
  if (berat > BERAT_MAX) return `Berat maksimal ${formatBerat(BERAT_MAX)}.`;
  return null;
}

export function buatIdPesanan(orders: Pesanan[]): string {
  const terbesar = orders.reduce((maks, o) => {
    const n = Number(o.id.replace(/\D/g, ""));
    return Number.isFinite(n) && n > maks ? n : maks;
  }, 0);
  return `LND-${String(terbesar + 1).padStart(4, "0")}`;
}

export function hariIni(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatRupiah(nilai: number): string {
  const bulat = Math.round(nilai);
  const teks = String(Math.abs(bulat)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${bulat < 0 ? "-" : ""}Rp${teks}`;
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function formatTanggal(iso: string | null): string {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-").map(Number);
  const bulan = BULAN[(m ?? 1) - 1];
  if (!y || !d || !bulan) return iso;
  return `${d} ${bulan} ${y}`;
}

export function formatBerat(berat: number): string {
  return `${String(berat).replace(".", ",")} kg`;
}

export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k.charAt(0).toUpperCase())
    .join("");
}

export function indeksStatus(status: StatusPesanan): number {
  return STATUS_PESANAN.indexOf(status);
}

// ---------- Data contoh ----------

const LAYANAN_AWAL: Layanan[] = [
  {
    id: "lyn-1",
    nama: "Cuci Kering",
    harga: 5000,
    deskripsi: "Pakaian dicuci bersih lalu dikeringkan dengan mesin, siap dilipat sendiri di rumah.",
    durasiHari: 2,
    ikon: "wind",
  },
  {
    id: "lyn-2",
    nama: "Cuci Setrika",
    harga: 7000,
    deskripsi: "Dicuci, dikeringkan, lalu disetrika rapi dan dilipat. Pilihan favorit pelanggan.",
    durasiHari: 3,
    ikon: "shirt",
  },
  {
    id: "lyn-3",
    nama: "Cuci Komplit",
    harga: 10000,
    deskripsi: "Paket lengkap: cuci, setrika, pewangi premium, dan kemasan plastik per pakaian.",
    durasiHari: 3,
    ikon: "sparkles",
  },
  {
    id: "lyn-4",
    nama: "Setrika Saja",
    harga: 5000,
    deskripsi: "Bawa pakaian bersih Anda, kami setrika licin dan lipat rapi.",
    durasiHari: 1,
    ikon: "iron",
  },
  {
    id: "lyn-5",
    nama: "Laundry Express",
    harga: 15000,
    deskripsi: "Butuh cepat? Cuci dan setrika selesai dalam 1 hari dengan prioritas pengerjaan.",
    durasiHari: 1,
    ikon: "zap",
  },
];

const PENGGUNA_AWAL: Pengguna[] = [
  {
    id: "usr-admin",
    nama: "Admin LaundryKu",
    email: "admin@laundryku.id",
    password: "admin123",
    telepon: "0811-1000-2000",
    alamat: "Jl. Melati No. 12, Makassar",
    role: "admin",
    bergabung: "2026-01-05",
  },
  {
    id: "usr-1",
    nama: "Siti Rahmawati",
    email: "siti@email.com",
    password: "siti123",
    telepon: "0812-3456-7801",
    alamat: "Jl. Anggrek No. 4, Makassar",
    role: "client",
    bergabung: "2026-08-14",
  },
  {
    id: "usr-2",
    nama: "Budi Santoso",
    email: "budi@email.com",
    password: "budi123",
    telepon: "0813-2211-4502",
    alamat: "Jl. Cendrawasih No. 21, Makassar",
    role: "client",
    bergabung: "2026-09-02",
  },
  {
    id: "usr-3",
    nama: "Dewi Lestari",
    email: "dewi@email.com",
    password: "dewi123",
    telepon: "0852-7788-1203",
    alamat: "Perum Griya Asri Blok C3, Gowa",
    role: "client",
    bergabung: "2026-09-20",
  },
  {
    id: "usr-4",
    nama: "Andi Pratama",
    email: "andi@email.com",
    password: "andi123",
    telepon: "0821-9090-3304",
    alamat: "Jl. Pettarani No. 88, Makassar",
    role: "client",
    bergabung: "2026-10-11",
  },
  {
    id: "usr-5",
    nama: "Rina Kusuma",
    email: "rina@email.com",
    password: "rina123",
    telepon: "0857-4455-6605",
    alamat: "Jl. Hertasning Baru No. 7, Makassar",
    role: "client",
    bergabung: "2026-11-03",
  },
  {
    id: "usr-6",
    nama: "Fajar Nugroho",
    email: "fajar@email.com",
    password: "fajar123",
    telepon: "0896-1212-7706",
    alamat: "Jl. Tamalanrea Raya No. 15, Makassar",
    role: "client",
    bergabung: "2026-11-25",
  },
];

type Benih = [
  pelangganId: string,
  layananId: string,
  berat: number,
  tanggalMasuk: string,
  status: StatusPesanan,
  bayar: MetodeBayar | null,
  catatan: string,
];

const BENIH_PESANAN: Benih[] = [
  ["usr-1", "lyn-2", 4, "2026-12-08", "Selesai", "Tunai", ""],
  ["usr-2", "lyn-3", 6.5, "2026-12-09", "Selesai", "QRIS", "Pisahkan pakaian putih."],
  ["usr-3", "lyn-1", 3, "2026-12-10", "Selesai", "Transfer Bank", ""],
  ["usr-4", "lyn-5", 2.5, "2026-12-12", "Selesai", "E-Wallet", "Diambil sore hari."],
  ["usr-1", "lyn-3", 5, "2026-12-13", "Siap Diambil", "QRIS", ""],
  ["usr-5", "lyn-2", 7, "2026-12-14", "Siap Diambil", null, "Jangan pakai pewangi kuat."],
  ["usr-6", "lyn-4", 3.5, "2026-12-15", "Sedang Dikeringkan", null, ""],
  ["usr-2", "lyn-1", 8, "2026-12-15", "Sedang Dikeringkan", "Tunai", "Ada selimut tebal."],
  ["usr-3", "lyn-5", 2, "2026-12-16", "Diproses", "QRIS", ""],
  ["usr-1", "lyn-1", 3, "2026-12-16", "Diproses", null, ""],
  ["usr-4", "lyn-2", 5.5, "2026-12-17", "Menunggu", null, "Kemeja kantor, mohon disetrika licin."],
  ["usr-5", "lyn-3", 4, "2026-12-17", "Menunggu", null, ""],
];

export function buatDataAwal(): Database {
  const orders: Pesanan[] = BENIH_PESANAN.map(
    ([pelangganId, layananId, berat, tanggalMasuk, status, bayar, catatan], i) => {
      const pelanggan = PENGGUNA_AWAL.find((u) => u.id === pelangganId);
      const layanan = LAYANAN_AWAL.find((l) => l.id === layananId);
      const harga = layanan?.harga ?? 0;
      return {
        id: `LND-${String(i + 1).padStart(4, "0")}`,
        pelangganId,
        namaPelanggan: pelanggan?.nama ?? "Pelanggan",
        layananId,
        namaLayanan: layanan?.nama ?? "Layanan",
        hargaPerKg: harga,
        berat,
        tanggalMasuk,
        estimasiSelesai: hitungEstimasi(tanggalMasuk, layanan?.durasiHari ?? 2),
        total: hitungTotal(harga, berat),
        status,
        statusBayar: bayar ? "Lunas" : "Belum Bayar",
        metodeBayar: bayar,
        tanggalBayar: bayar ? tanggalMasuk : null,
        catatan,
      };
    },
  );
  return {
    users: PENGGUNA_AWAL.map((u) => ({ ...u })),
    services: LAYANAN_AWAL.map((l) => ({ ...l })),
    orders,
  };
}

export const AKUN_DEMO = {
  admin: { email: "admin@laundryku.id", password: "admin123" },
  client: { email: "siti@email.com", password: "siti123" },
} as const;
