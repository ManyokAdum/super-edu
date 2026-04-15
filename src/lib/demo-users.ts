import type { AuthUser } from "@/types/eduflow";

export const DEMO_USERS: {
  email: string;
  password: string;
  user: AuthUser;
}[] = [
  {
    email: "admin@eduflow.edu",
    password: "Admin123!",
    user: {
      id: "u-admin",
      email: "admin@eduflow.edu",
      name: "Alex Morgan",
      role: "admin",
    },
  },
  {
    email: "teacher@eduflow.edu",
    password: "Teacher123!",
    user: {
      id: "u-teacher",
      email: "teacher@eduflow.edu",
      name: "Dr. Sarah Kim",
      role: "teacher",
    },
  },
  {
    email: "student@eduflow.edu",
    password: "Student123!",
    user: {
      id: "u-student",
      email: "student@eduflow.edu",
      name: "Amara Okafor",
      role: "student",
      studentProfileId: "1",
    },
  },
];

export function findDemoUser(email: string, password: string): AuthUser | null {
  const row = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  );
  return row ? row.user : null;
}
