import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Clock,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
} from "lucide-react";
import type { UserRole } from "@/types/eduflow";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export const mainNavItems: NavItem[] = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard, roles: ["admin", "teacher", "student"] },
  { label: "Students", path: "/students", icon: Users, roles: ["admin", "teacher"] },
  { label: "Courses", path: "/courses", icon: BookOpen, roles: ["admin", "teacher", "student"] },
  { label: "Attendance", path: "/attendance", icon: CalendarCheck, roles: ["admin", "teacher"] },
  { label: "Grades", path: "/grades", icon: GraduationCap, roles: ["admin", "teacher", "student"] },
  { label: "Timetable", path: "/timetable", icon: Clock, roles: ["admin", "teacher", "student"] },
  { label: "Fees", path: "/fees", icon: CreditCard, roles: ["admin", "teacher", "student"] },
  { label: "Notifications", path: "/notifications", icon: Bell, roles: ["admin", "teacher", "student"] },
  { label: "Reports", path: "/reports", icon: BarChart3, roles: ["admin", "teacher"] },
];

export const settingsNavItem: NavItem = {
  label: "Settings",
  path: "/settings",
  icon: Settings,
  roles: ["admin", "teacher", "student"],
};

export function filterNavForRole(role: UserRole, items: NavItem[]): NavItem[] {
  return items.filter((item) => item.roles.includes(role));
}
