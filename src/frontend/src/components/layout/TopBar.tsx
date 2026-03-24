import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface TopBarProps {
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function TopBar({
  pageTitle,
  searchQuery,
  onSearchChange,
}: TopBarProps) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="h-[64px] flex-shrink-0 bg-card border-b border-border flex items-center px-6 gap-4 shadow-xs">
      {/* Page title area */}
      <div className="min-w-0 mr-auto">
        <h1 className="text-xl font-bold text-foreground truncate">
          {pageTitle}
        </h1>
        <p className="text-xs text-muted-foreground hidden sm:block">{today}</p>
      </div>

      {/* Search */}
      <div className="relative w-64 hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          data-ocid="topbar.search_input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search farmers, records…"
          className="pl-9 h-9 rounded-full bg-background text-sm"
        />
      </div>

      {/* User chip */}
      <div className="flex items-center gap-2.5 pl-3 border-l border-border">
        <Avatar className="w-8 h-8">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
            AD
          </AvatarFallback>
        </Avatar>
        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-foreground leading-tight">
            Admin
          </p>
          <p className="text-xs text-muted-foreground leading-tight">
            Administrator
          </p>
        </div>
      </div>
    </header>
  );
}
