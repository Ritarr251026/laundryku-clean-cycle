import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

import heroAsset from "@/assets/laundry-serah.jpg.asset.json";
import { Logo } from "@/components/brand";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <Link to="/" aria-label="LaundryKu, ke beranda" className="w-fit">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-hero p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-center">
        <img
          src={heroAsset.url}
          alt="Petugas laundry menyerahkan pakaian bersih kepada pelanggan"
          width={1472}
          height={1104}
          className="aspect-4/3 w-full max-w-lg object-cover rounded-3xl shadow-lift ring-1 ring-primary-foreground/20"
        />
        <h2 className="mt-10 max-w-md text-3xl font-extrabold leading-tight">
          Kelola dan pantau laundry dalam satu tempat.
        </h2>
        <ul className="mt-6 space-y-3 text-primary-foreground/85">
          {[
            "Total biaya dihitung otomatis",
            "Status cucian diperbarui langsung",
            "Riwayat pesanan tersimpan rapi",
          ].map((t) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid size-6 place-items-center rounded-full bg-sky text-navy">
                <Check className="size-3.5" aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
