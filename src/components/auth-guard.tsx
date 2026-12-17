import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Memuat } from "@/components/bits";
import type { Role } from "@/lib/laundry";
import { useStore } from "@/lib/store";

/** Hanya menampilkan isi untuk pengguna dengan peran yang sesuai; lainnya dialihkan. */
export function HanyaPeran({ peran, children }: { peran: Role; children: ReactNode }) {
  const { ready, user } = useStore();
  const navigate = useNavigate();
  const boleh = ready && user?.role === peran;

  useEffect(() => {
    if (!ready || boleh) return;
    if (!user) void navigate({ to: "/login", replace: true });
    else void navigate({ to: user.role === "admin" ? "/admin" : "/client", replace: true });
  }, [ready, boleh, user, navigate]);

  if (!boleh) return <Memuat />;
  return <>{children}</>;
}
