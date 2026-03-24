import { cn } from "@/lib/utils";
import {
  Building2,
  CreditCard,
  Droplets,
  LayoutDashboard,
  Truck,
  Users,
} from "lucide-react";
import type { PageType } from "../../App";

interface SidebarProps {
  activePage: PageType;
  onNavigate: (page: PageType) => void;
}

const NAV_ITEMS: { page: PageType; label: string; icon: React.ElementType }[] =
  [
    { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { page: "farmers", label: "Farmers", icon: Users },
    { page: "vlcc", label: "VLCC Collections", icon: Truck },
    { page: "mcc", label: "MCC Collections", icon: Building2 },
    { page: "payments", label: "Payments", icon: CreditCard },
  ];

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="w-[260px] flex-shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border overflow-y-auto"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.955 0.025 228) 0%, oklch(0.968 0.016 228) 100%)",
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm flex-shrink-0">
          <Droplets className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground leading-tight">
            The Creative
          </p>
          <p className="text-xs font-semibold text-primary leading-tight">
            Dairy
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ page, label, icon: Icon }) => {
          const isActive = activePage === page;
          return (
            <button
              type="button"
              key={page}
              data-ocid={`nav.${page}.link`}
              onClick={() => onNavigate(page)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-accent text-accent-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 flex-shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              />
              <span>{label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom info */}
      <div className="px-5 py-4 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground">Dairy Management v1.0</p>
      </div>
    </aside>
  );
}
