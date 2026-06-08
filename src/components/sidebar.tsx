"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FolderKanban, 
  TicketCheck, 
  DollarSign, 
  RotateCcw,
  Activity,
  Users,
  Trash
} from "lucide-react";
import { cn } from "@/lib/utils";
import { resetLocalDatabase, clearLocalDatabase } from "@/lib/db";
import { Button } from "./ui/button";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
    },
    {
      label: "Projects",
      href: "/projects",
      icon: FolderKanban,
    },
    {
      label: "Tickets",
      href: "/tickets",
      icon: TicketCheck,
    },
    {
      label: "Finance",
      href: "/finance",
      icon: DollarSign,
    },
    {
      label: "Team",
      href: "/team",
      icon: Users,
    },
  ];

  const handleReset = () => {
    if (confirm("Are you sure you want to reset the database to default mock data? Any local changes will be lost.")) {
      resetLocalDatabase();
      window.location.reload();
    }
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all database tables? This will delete all projects, tasks, tickets, and transactions.")) {
      clearLocalDatabase();
      window.location.reload();
    }
  };

  return (
    <aside className="w-64 border-r border-border bg-[#0b0b0d] flex flex-col justify-between h-screen sticky top-0 shrink-0">
      <div className="flex flex-col gap-6 py-6">
        {/* Brand Logo */}
        <div className="px-6 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
            <Activity className="h-4.5 w-4.5 text-primary animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none tracking-tight">Pulse</h1>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Startup Hub</span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 group",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1 h-4 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Database Action */}
      <div className="p-4 border-t border-border flex flex-col gap-4 bg-[#0a0a0c]">
        {/* Current User */}
        <div className="flex items-center gap-3">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
            alt="Noel Jordan"
            className="h-9 w-9 rounded-full object-cover border border-border"
          />
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-foreground truncate leading-none mb-1">Noel Jordan</p>
            <p className="text-[10px] text-muted-foreground truncate leading-none">CEO & Founder</p>
          </div>
        </div>

        {/* Database Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="flex-1 text-[11px] font-normal border-border hover:bg-secondary flex items-center justify-center gap-1.5 h-8 px-1"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Mocks
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            className="flex-1 text-[11px] font-normal border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 flex items-center justify-center gap-1.5 h-8 px-1"
          >
            <Trash className="h-3 w-3" />
            Clear Data
          </Button>
        </div>
      </div>
    </aside>
  );
}
