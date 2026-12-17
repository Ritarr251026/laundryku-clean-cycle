import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, ClipboardList, LayoutDashboard, Shirt, Users } from "lucide-react";

import { Logo } from "@/components/brand";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const MENU = [
  { judul: "Dashboard", ke: "/admin", ikon: LayoutDashboard },
  { judul: "Pesanan & Pembayaran", ke: "/admin/pesanan", ikon: ClipboardList },
  { judul: "Pelanggan", ke: "/admin/pelanggan", ikon: Users },
  { judul: "Layanan", ke: "/admin/layanan", ikon: Shirt },
  { judul: "Laporan Transaksi", ke: "/admin/laporan", ikon: BarChart3 },
] as const;

export function AdminSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const ciut = state === "collapsed";
  const jalur = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon" className="no-print">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" aria-label="LaundryKu, ke beranda" className="text-sidebar-foreground">
          {ciut ? <Logo terang className="[&>span:last-child]:hidden" /> : <Logo terang />}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MENU.map((m) => (
                <SidebarMenuItem key={m.ke}>
                  <SidebarMenuButton
                    asChild
                    isActive={jalur === m.ke || jalur === `${m.ke}/`}
                    tooltip={m.judul}
                    className="h-10 font-medium data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
                  >
                    <Link to={m.ke} onClick={() => setOpenMobile(false)}>
                      <m.ikon />
                      <span>{m.judul}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
