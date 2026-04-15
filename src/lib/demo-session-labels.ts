import type { UserRole } from "@/types/eduflow";

/** Shown on dashboards instead of demo persona names. */
export function demoAccountHeadline(role: UserRole | undefined): string {
  if (role === "admin") return "Administrator account";
  if (role === "teacher") return "Teacher account";
  if (role === "student") return "Student account";
  return "Demo account";
}

/** Compact avatar text for demo sessions (no real names). */
export function demoAccountInitials(role: UserRole | undefined): string {
  if (role === "admin") return "A";
  if (role === "teacher") return "T";
  if (role === "student") return "S";
  return "?";
}
