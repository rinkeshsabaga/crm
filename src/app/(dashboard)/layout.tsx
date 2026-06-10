import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Omnibox } from "@/components/omnibox/Omnibox";
import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-radial-brand">
      <Sidebar />
      <div className="grid grid-rows-[auto_1fr] flex-1 overflow-hidden">
        <Header />
        <main className="overflow-y-auto">
          {children}
        </main>
      </div>
      <Omnibox />
    </div>
  );
}
