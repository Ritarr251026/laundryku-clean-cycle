import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { Globe, LogOut } from "lucide-react";
import { toast } from "sonner";

import { AdminSidebar } from "@/components/admin-sidebar";
import { HanyaPeran } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { inisial } from "@/lib/laundry";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  component: TataLetakAdmin,
});

function TataLetakAdmin() {
  const { user, logout } = useStore();
  const navigate = useNavigate();

  const keluar = () => {
    logout();
    toast.success("Anda telah keluar.");
    void navigate({ to: "/login" });
  };

  return (
    <HanyaPeran peran="admin">
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AdminSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6">
              <SidebarTrigger aria-label="Buka atau tutup menu" />
              <p className="hidden text-sm font-semibold text-muted-foreground sm:block">
                Panel Admin
              </p>
              <div className="ml-auto flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to="/">
                    <Globe /> Lihat situs
                  </Link>
                </Button>
                <span className="flex items-center gap-2">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {user ? inisial(user.nama) : ""}
                  </span>
                  <span className="hidden max-w-36 truncate text-sm font-semibold md:block">
                    {user?.nama}
                  </span>
                </span>
                <Button variant="outline" size="sm" onClick={keluar}>
                  <LogOut /> Keluar
                </Button>
              </div>
            </header>
            <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
              <div className="mx-auto max-w-6xl">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </HanyaPeran>
  );
}
