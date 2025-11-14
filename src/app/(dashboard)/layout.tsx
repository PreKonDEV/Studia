import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";


export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <>
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-svh flex-1 flex-col">
        <header className="sticky top-0 z-30 bg-background">
          <div className="flex h-14 items-center gap-3 px-4">
            <SidebarTrigger className="size-9 [&>svg]:size-5" />
            <span className="text-lg font-semibold">Mes Espace</span>
          </div>
          <Separator />
        </header>
        <div className="flex-1 p-4">{children}</div>
      </main>
    </SidebarProvider>
    </>
);
}