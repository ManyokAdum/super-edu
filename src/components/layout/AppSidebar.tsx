import { Link, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { mainNavItems, settingsNavItem, filterNavForRole } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function AppSidebar({ className, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useEduflow();

  if (!user) return null;

  const navItems = filterNavForRole(user.role, mainNavItems);
  const settingsOk = settingsNavItem.roles.includes(user.role);

  const handleLogout = () => {
    logout();
    onNavigate?.();
    navigate("/login", { replace: true });
  };

  const linkClass = (path: string) => {
    const isActive = location.pathname === path;
    return cn(
      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
      isActive
        ? "bg-sidebar-accent text-sidebar-primary-foreground"
        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
    );
  };

  return (
    <aside      className={cn(
        "flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
        className,
      )}
    >
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
          <GraduationCap className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        <div>
          <h1 className="font-heading text-sm font-semibold leading-snug text-sidebar-primary-foreground">
            Super Student Management
          </h1>
          <p className="text-xs text-sidebar-muted">Campus directory & academics</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={linkClass(item.path)}
            >
              <item.icon className={cn("h-[18px] w-[18px]", isActive ? "text-sidebar-primary" : "")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-3 space-y-1">
        {settingsOk && (
          <Link to={settingsNavItem.path} onClick={onNavigate} className={linkClass(settingsNavItem.path)}>
            <settingsNavItem.icon className="h-[18px] w-[18px]" />
            {settingsNavItem.label}
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Log out
        </button>
      </div>
    </aside>
  );
}
