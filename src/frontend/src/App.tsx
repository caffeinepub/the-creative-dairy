import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import TopBar from "./components/layout/TopBar";
import Dashboard from "./pages/Dashboard";
import Farmers from "./pages/Farmers";
import MCCCollections from "./pages/MCCCollections";
import Payments from "./pages/Payments";
import VLCCCollections from "./pages/VLCCCollections";

export type PageType = "dashboard" | "farmers" | "vlcc" | "mcc" | "payments";

const PAGE_TITLES: Record<PageType, string> = {
  dashboard: "Dashboard",
  farmers: "Farmers",
  vlcc: "VLCC Collections",
  mcc: "MCC Collections",
  payments: "Payments",
};

export default function App() {
  const [activePage, setActivePage] = useState<PageType>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard onNavigate={setActivePage} />;
      case "farmers":
        return <Farmers searchQuery={searchQuery} />;
      case "vlcc":
        return <VLCCCollections searchQuery={searchQuery} />;
      case "mcc":
        return <MCCCollections searchQuery={searchQuery} />;
      case "payments":
        return <Payments searchQuery={searchQuery} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar
          pageTitle={PAGE_TITLES[activePage]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <main className="flex-1 overflow-y-auto px-6 py-6">
          {renderPage()}
          <footer className="mt-10 pt-4 border-t border-border text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} The Creative Dairy. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="underline hover:text-primary transition-colors"
              target="_blank"
              rel="noreferrer"
            >
              caffeine.ai
            </a>
          </footer>
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
