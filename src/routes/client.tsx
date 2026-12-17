import { createFileRoute, Outlet } from "@tanstack/react-router";

import { HanyaPeran } from "@/components/auth-guard";
import { SiteFooter, SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/client")({
  component: TataLetakClient,
});

function TataLetakClient() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <HanyaPeran peran="client">
          <Outlet />
        </HanyaPeran>
      </main>
      <SiteFooter />
    </div>
  );
}
