import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  buatDataAwal,
  buatIdPesanan,
  hariIni,
  hitungEstimasi,
  hitungTotal,
  type Database,
  type IkonLayanan,
  type Layanan,
  type MetodeBayar,
  type Pengguna,
  type Pesanan,
  type StatusPesanan,
} from "@/lib/laundry";

const KUNCI_DB = "laundryku-db-v1";
const KUNCI_SESI = "laundryku-sesi";

type Hasil<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

export type DataPelanggan = { nama: string; email: string; telepon: string; alamat: string };
export type DataLayanan = {
  nama: string;
  harga: number;
  deskripsi: string;
  durasiHari: number;
  ikon: IkonLayanan;
};

type StoreValue = {
  /** false sampai data browser selesai dimuat */
  ready: boolean;
  db: Database;
  user: Pengguna | null;
  login: (email: string, password: string) => Hasil<Pengguna>;
  register: (data: DataPelanggan & { password: string }) => Hasil<Pengguna>;
  logout: () => void;
  tambahPelanggan: (data: DataPelanggan & { password: string }) => Hasil<Pengguna>;
  ubahPelanggan: (id: string, data: DataPelanggan) => Hasil;
  hapusPelanggan: (id: string) => void;
  tambahLayanan: (data: DataLayanan) => Hasil;
  ubahLayanan: (id: string, data: DataLayanan) => Hasil;
  hapusLayanan: (id: string) => void;
  buatPesanan: (data: {
    pelangganId: string;
    layananId: string;
    berat: number;
    catatan: string;
  }) => Hasil<Pesanan>;
  ubahStatus: (id: string, status: StatusPesanan) => void;
  tandaiLunas: (id: string, metode: MetodeBayar) => void;
  batalkanPembayaran: (id: string) => void;
  hapusPesanan: (id: string) => void;
  resetData: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

function idBaru(awalan: string): string {
  return `${awalan}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function bacaDb(): Database | null {
  try {
    const mentah = window.localStorage.getItem(KUNCI_DB);
    if (!mentah) return null;
    const data = JSON.parse(mentah) as Partial<Database>;
    if (Array.isArray(data.users) && Array.isArray(data.services) && Array.isArray(data.orders)) {
      return { users: data.users, services: data.services, orders: data.orders };
    }
  } catch {
    // data rusak: pakai data contoh
  }
  return null;
}

function simpanDb(db: Database) {
  try {
    window.localStorage.setItem(KUNCI_DB, JSON.stringify(db));
  } catch {
    // penyimpanan penuh atau diblokir: data tetap ada selama tab terbuka
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database>(buatDataAwal);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const dbRef = useRef(db);

  useEffect(() => {
    const tersimpan = bacaDb();
    if (tersimpan) {
      dbRef.current = tersimpan;
      setDb(tersimpan);
    } else {
      simpanDb(dbRef.current);
    }
    try {
      setUserId(window.sessionStorage.getItem(KUNCI_SESI));
    } catch {
      setUserId(null);
    }
    setReady(true);

    // Perubahan dari tab lain (mis. admin mengubah status) langsung terlihat di sini.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KUNCI_DB) return;
      const baru = bacaDb();
      if (baru) {
        dbRef.current = baru;
        setDb(baru);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commit = useCallback((ubah: (lama: Database) => Database) => {
    const baru = ubah(dbRef.current);
    dbRef.current = baru;
    setDb(baru);
    simpanDb(baru);
  }, []);

  const setSesi = useCallback((id: string | null) => {
    setUserId(id);
    try {
      if (id) window.sessionStorage.setItem(KUNCI_SESI, id);
      else window.sessionStorage.removeItem(KUNCI_SESI);
    } catch {
      // abaikan
    }
  }, []);

  const value = useMemo<StoreValue>(() => {
    const emailDipakai = (email: string, kecualiId?: string) =>
      dbRef.current.users.some(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.id !== kecualiId,
      );

    const buatPengguna = (data: DataPelanggan & { password: string }): Hasil<Pengguna> => {
      if (emailDipakai(data.email)) return { ok: false, error: "Email sudah terdaftar." };
      const baru: Pengguna = {
        id: idBaru("usr"),
        nama: data.nama.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        telepon: data.telepon.trim(),
        alamat: data.alamat.trim(),
        role: "client",
        bergabung: hariIni(),
      };
      commit((d) => ({ ...d, users: [...d.users, baru] }));
      return { ok: true, data: baru };
    };

    const namaLayananDipakai = (nama: string, kecualiId?: string) =>
      dbRef.current.services.some(
        (l) => l.nama.toLowerCase() === nama.trim().toLowerCase() && l.id !== kecualiId,
      );

    return {
      ready,
      db,
      user: db.users.find((u) => u.id === userId) ?? null,

      login(email, password) {
        const u = dbRef.current.users.find(
          (x) => x.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (!u || u.password !== password) {
          return { ok: false, error: "Email atau kata sandi salah." };
        }
        setSesi(u.id);
        return { ok: true, data: u };
      },

      register(data) {
        const hasil = buatPengguna(data);
        if (hasil.ok) setSesi(hasil.data.id);
        return hasil;
      },

      logout() {
        setSesi(null);
      },

      tambahPelanggan: buatPengguna,

      ubahPelanggan(id, data) {
        if (emailDipakai(data.email, id)) return { ok: false, error: "Email sudah dipakai." };
        const nama = data.nama.trim();
        commit((d) => ({
          ...d,
          users: d.users.map((u) =>
            u.id === id
              ? {
                  ...u,
                  nama,
                  email: data.email.trim().toLowerCase(),
                  telepon: data.telepon.trim(),
                  alamat: data.alamat.trim(),
                }
              : u,
          ),
          orders: d.orders.map((o) => (o.pelangganId === id ? { ...o, namaPelanggan: nama } : o)),
        }));
        return { ok: true, data: undefined };
      },

      hapusPelanggan(id) {
        commit((d) => ({ ...d, users: d.users.filter((u) => u.id !== id || u.role === "admin") }));
      },

      tambahLayanan(data) {
        if (namaLayananDipakai(data.nama)) return { ok: false, error: "Nama layanan sudah ada." };
        const baru: Layanan = { id: idBaru("lyn"), ...data, nama: data.nama.trim() };
        commit((d) => ({ ...d, services: [...d.services, baru] }));
        return { ok: true, data: undefined };
      },

      ubahLayanan(id, data) {
        if (namaLayananDipakai(data.nama, id)) {
          return { ok: false, error: "Nama layanan sudah ada." };
        }
        commit((d) => ({
          ...d,
          services: d.services.map((l) =>
            l.id === id ? { ...l, ...data, nama: data.nama.trim() } : l,
          ),
        }));
        return { ok: true, data: undefined };
      },

      hapusLayanan(id) {
        commit((d) => ({ ...d, services: d.services.filter((l) => l.id !== id) }));
      },

      buatPesanan({ pelangganId, layananId, berat, catatan }) {
        const d = dbRef.current;
        const pelanggan = d.users.find((u) => u.id === pelangganId);
        const layanan = d.services.find((l) => l.id === layananId);
        if (!pelanggan) return { ok: false, error: "Pelanggan tidak ditemukan." };
        if (!layanan) return { ok: false, error: "Layanan tidak ditemukan." };
        const tanggalMasuk = hariIni();
        const baru: Pesanan = {
          id: buatIdPesanan(d.orders),
          pelangganId,
          namaPelanggan: pelanggan.nama,
          layananId,
          namaLayanan: layanan.nama,
          hargaPerKg: layanan.harga,
          berat,
          tanggalMasuk,
          estimasiSelesai: hitungEstimasi(tanggalMasuk, layanan.durasiHari),
          total: hitungTotal(layanan.harga, berat),
          status: "Menunggu",
          statusBayar: "Belum Bayar",
          metodeBayar: null,
          tanggalBayar: null,
          catatan: catatan.trim(),
        };
        commit((x) => ({ ...x, orders: [...x.orders, baru] }));
        return { ok: true, data: baru };
      },

      ubahStatus(id, status) {
        commit((d) => ({
          ...d,
          orders: d.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        }));
      },

      tandaiLunas(id, metode) {
        commit((d) => ({
          ...d,
          orders: d.orders.map((o) =>
            o.id === id
              ? { ...o, statusBayar: "Lunas", metodeBayar: metode, tanggalBayar: hariIni() }
              : o,
          ),
        }));
      },

      batalkanPembayaran(id) {
        commit((d) => ({
          ...d,
          orders: d.orders.map((o) =>
            o.id === id
              ? { ...o, statusBayar: "Belum Bayar", metodeBayar: null, tanggalBayar: null }
              : o,
          ),
        }));
      },

      hapusPesanan(id) {
        commit((d) => ({ ...d, orders: d.orders.filter((o) => o.id !== id) }));
      },

      resetData() {
        commit(() => buatDataAwal());
      },
    };
  }, [ready, db, userId, commit, setSesi]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return ctx;
}
