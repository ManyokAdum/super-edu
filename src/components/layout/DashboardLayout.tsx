import { ReactNode, useState } from "react";
import { AppSidebar } from "./AppSidebar";
import { Search, Bell, Menu } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { demoAccountHeadline, demoAccountInitials } from "@/lib/demo-session-labels";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function DashboardLayout({ children, title, subtitle }: DashboardLayoutProps) {
  const { user } = useEduflow();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = demoAccountInitials(user?.role);
  const accountHeadline = demoAccountHeadline(user?.role);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <div className="hidden md:block fixed left-0 top-0 z-40 h-screen">
        <AppSidebar />
      </div>

      <div className="md:ml-64">
        <header className="sticky top-0 z-30 flex flex-col gap-3 border-b border-border bg-background/80 backdrop-blur-sm px-4 sm:px-8 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden shrink-0" aria-label="Open menu">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 bg-sidebar border-sidebar-border">
                <AppSidebar onNavigate={() => setMobileOpen(false)} className="border-0 w-full" />
              </SheetContent>
            </Sheet>
            <div>
              <h1 className="font-heading text-lg sm:text-xl font-semibold text-foreground">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-end">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                type="search"
                placeholder="Search…"
                aria-label="Global search"
                className="h-9 w-48 lg:w-64 rounded-lg border border-input bg-muted pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              type="button"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-input hover:bg-muted transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                3
              </span>
            </button>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-xs font-semibold text-primary-foreground">
                {initials}
              </div>
              <div className="hidden lg:block min-w-0">
                <p className="text-sm font-medium text-foreground truncate max-w-[200px]">{accountHeadline}</p>
                <p className="text-xs text-muted-foreground">Demo session</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
