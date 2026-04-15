import type { Student, Course } from "@/data/mock-data";

export type UserRole = "admin" | "teacher" | "student";

export interface CourseGrade {
  id: string;
  studentId: string;
  courseId: string;
  score: number;
}

export interface Enrollment {
  studentId: string;
  courseId: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  present: boolean;
}

export interface FeeRecord {
  studentId: string;
  totalFee: number;
  paid: number;
}

export interface AppData {
  students: Student[];
  courses: Course[];
  enrollments: Enrollment[];
  grades: CourseGrade[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** When role is student, matches `Student.id` in app data */
  studentProfileId?: string;
}
