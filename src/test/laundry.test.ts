import { describe, expect, it } from "vitest";

import {
  buatDataAwal,
  buatIdPesanan,
  hitungEstimasi,
  hitungTotal,
  validasiBerat,
} from "@/lib/laundry";

describe("aturan biaya laundry", () => {
  it("total = harga per kg x berat", () => {
    expect(hitungTotal(7000, 4)).toBe(28000); // Cuci Setrika 4 kg
    expect(hitungTotal(15000, 2.5)).toBe(37500); // Laundry Express 2,5 kg
    expect(hitungTotal(5000, 3)).toBe(15000); // Cuci Kering 3 kg
  });

  it("total 0 untuk berat atau harga tidak valid", () => {
    expect(hitungTotal(7000, 0)).toBe(0);
    expect(hitungTotal(7000, Number.NaN)).toBe(0);
    expect(hitungTotal(0, 3)).toBe(0);
  });

  it("menolak berat di luar batas", () => {
    expect(validasiBerat(0.2)).not.toBeNull();
    expect(validasiBerat(101)).not.toBeNull();
    expect(validasiBerat(3)).toBeNull();
  });
});

describe("estimasi dan ID pesanan", () => {
  it("estimasi selesai = tanggal masuk + durasi layanan", () => {
    expect(hitungEstimasi("2026-12-17", 3)).toBe("2026-12-20");
    expect(hitungEstimasi("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("ID pesanan baru melanjutkan nomor terbesar", () => {
    const { orders } = buatDataAwal();
    expect(buatIdPesanan(orders)).toBe("LND-0013");
    expect(buatIdPesanan([])).toBe("LND-0001");
  });
});

describe("data contoh", () => {
  it("memuat harga layanan sesuai daftar dan minimal 8 pesanan", () => {
    const db = buatDataAwal();
    const harga = Object.fromEntries(db.services.map((l) => [l.nama, l.harga]));
    expect(harga).toEqual({
      "Cuci Kering": 5000,
      "Cuci Setrika": 7000,
      "Cuci Komplit": 10000,
      "Setrika Saja": 5000,
      "Laundry Express": 15000,
    });
    expect(db.orders.length).toBeGreaterThanOrEqual(8);
    for (const o of db.orders) expect(o.total).toBe(hitungTotal(o.hargaPerKg, o.berat));
  });
});
