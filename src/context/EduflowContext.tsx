import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Student, Course } from "@/data/mock-data";
import type { AppData, AuthUser, CourseGrade, Enrollment } from "@/types/eduflow";
import { createSessionToken, parseSessionToken, payloadToAuthUser } from "@/lib/auth-token";
import { findDemoUser } from "@/lib/demo-users";
import { createSeedData, nextStudentId, syncAllGpas, syncCourseEnrolled } from "@/lib/seed-data";

const AUTH_KEY = "eduflow-auth-v1";
const DATA_KEY = "eduflow-data-v1";

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed.students?.length && parsed.courses?.length) return parsed;
    }
  } catch {
    /* ignore */
  }
  const seed = createSeedData();
  localStorage.setItem(DATA_KEY, JSON.stringify(seed));
  return seed;
}

function loadToken(): string | null {
  try {
    return localStorage.getItem(AUTH_KEY);
  } catch {
    return null;
  }
}

interface EduflowContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => { ok: true } | { ok: false; message: string };
  logout: () => void;
  data: AppData;
  /** Students visible for current role */
  visibleStudents: Student[];
  visibleCourses: Course[];
  enrollmentsForCourse: (courseId: string) => Enrollment[];
  studentsInCourse: (courseId: string) => Student[];
  addStudent: (input: Omit<Student, "id" | "studentId"> & { studentId?: string }) => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addCourse: (input: Omit<Course, "id" | "enrolled"> & { id?: string }) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  enrollStudent: (studentId: string, courseId: string) => { ok: true } | { ok: false; message: string };
  unenrollStudent: (studentId: string, courseId: string) => void;
  setGrade: (studentId: string, courseId: string, score: number) => void;
  setAttendance: (
    studentId: string,
    courseId: string,
    date: string,
    present: boolean,
  ) => void;
  getAttendance: (studentId: string, courseId: string, date: string) => boolean | undefined;
  updateFeePaid: (studentId: string, paid: number) => void;
  canManageStudents: boolean;
  canManageCourses: boolean;
  canGrade: boolean;
  isStudentView: boolean;
}

const EduflowContext = createContext<EduflowContextValue | null>(null);

export function EduflowProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => loadToken());
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    const t = loadToken();
    if (t && !parseSessionToken(t)) {
      try {
        localStorage.removeItem(AUTH_KEY);
      } catch {
        /* ignore */
      }
      setToken(null);
    }
  }, []);

  const user = useMemo(() => {
    const p = parseSessionToken(token);
    return p ? payloadToAuthUser(p) : null;
  }, [token]);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data]);

  const login = useCallback((email: string, password: string) => {
    if (password.length < 8) {
      return { ok: false as const, message: "Password must be at least 8 characters." };
    }
    const u = findDemoUser(email, password);
    if (!u) {
      return { ok: false as const, message: "Invalid email or password." };
    }
    const t = createSessionToken({
      sub: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      studentProfileId: u.studentProfileId,
    });
    setToken(t);
    try {
      localStorage.setItem(AUTH_KEY, t);
    } catch {
      /* ignore */
    }
    return { ok: true as const };
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    try {
      localStorage.removeItem(AUTH_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const canManageStudents = user?.role === "admin";
  const canManageCourses = user?.role === "admin";
  const canGrade = user?.role === "admin" || user?.role === "teacher";
  const isStudentView = user?.role === "student";

  const visibleStudents = useMemo(() => {
    if (!user) return [];
    if (user.role === "student" && user.studentProfileId) {
      return data.students.filter((s) => s.id === user.studentProfileId);
    }
    return data.students;
  }, [data.students, user]);

  const visibleCourses = useMemo(() => {
    if (!user) return [];
    if (user.role === "student" && user.studentProfileId) {
      const ids = new Set(
        data.enrollments.filter((e) => e.studentId === user.studentProfileId).map((e) => e.courseId),
      );
      return data.courses.filter((c) => ids.has(c.id));
    }
    return data.courses;
  }, [data.courses, data.enrollments, user]);

  const enrollmentsForCourse = useCallback(
    (courseId: string) => data.enrollments.filter((e) => e.courseId === courseId),
    [data.enrollments],
  );

  const studentsInCourse = useCallback(
    (courseId: string) => {
      const ids = new Set(enrollmentsForCourse(courseId).map((e) => e.studentId));
      return data.students.filter((s) => ids.has(s.id));
    },
    [data.students, enrollmentsForCourse],
  );

  const addStudent = useCallback(
    (input: Omit<Student, "id" | "studentId"> & { studentId?: string }) => {
      setData((d) => {
        const id = String(Date.now());
        const studentId = input.studentId?.trim() || nextStudentId(d.students);
        const s: Student = {
          ...input,
          id,
          studentId,
        };
        const fees = [...d.fees, { studentId: id, totalFee: 12500, paid: 0 }];
        return { ...d, students: [...d.students, s], fees };
      });
    },
    [],
  );

  const updateStudent = useCallback((id: string, patch: Partial<Student>) => {
    setData((d) => ({
      ...d,
      students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setData((d) => {
      const students = d.students.filter((s) => s.id !== id);
      const enrollments = d.enrollments.filter((e) => e.studentId !== id);
      const grades = d.grades.filter((g) => g.studentId !== id);
      const attendance = d.attendance.filter((a) => a.studentId !== id);
      const fees = d.fees.filter((f) => f.studentId !== id);
      const courses = [...d.courses];
      syncCourseEnrolled(courses, enrollments);
      return { ...d, students, enrollments, grades, attendance, fees, courses };
    });
  }, []);

  const addCourse = useCallback((input: Omit<Course, "id" | "enrolled"> & { id?: string }) => {
    setData((d) => {
      const id = input.id || `c-${Date.now()}`;
      const c: Course = {
        ...input,
        id,
        enrolled: 0,
      };
      return { ...d, courses: [...d.courses, c] };
    });
  }, []);

  const updateCourse = useCallback((id: string, patch: Partial<Course>) => {
    setData((d) => ({
      ...d,
      courses: d.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCourse = useCallback((id: string) => {
    setData((d) => {
      const courses = d.courses.filter((c) => c.id !== id);
      const enrollments = d.enrollments.filter((e) => e.courseId !== id);
      const grades = d.grades.filter((g) => g.courseId !== id);
      const attendance = d.attendance.filter((a) => a.courseId !== id);
      const next = { ...d, courses, enrollments, grades, attendance };
      syncCourseEnrolled(next.courses, next.enrollments);
      syncAllGpas(next.students, next.grades);
      return next;
    });
  }, []);

  const enrollStudent = useCallback(
    (studentId: string, courseId: string): { ok: true } | { ok: false; message: string } => {
      let result: { ok: true } | { ok: false; message: string } = { ok: true };
      setData((d) => {
        const course = d.courses.find((c) => c.id === courseId);
        if (!course) {
          result = { ok: false, message: "Course not found." };
          return d;
        }
        const count = d.enrollments.filter((e) => e.courseId === courseId).length;
        if (count >= course.capacity) {
          result = { ok: false, message: "Course is at full capacity." };
          return d;
        }
        const exists = d.enrollments.some((e) => e.studentId === studentId && e.courseId === courseId);
        if (exists) {
          result = { ok: false, message: "Student is already enrolled." };
          return d;
        }
        const enrollments = [...d.enrollments, { studentId, courseId }];
        const grades: CourseGrade[] = [...d.grades];
        const hasGrade = grades.some((g) => g.studentId === studentId && g.courseId === courseId);
        if (!hasGrade) {
          grades.push({
            id: `grade-${Date.now()}`,
            studentId,
            courseId,
            score: 85,
          });
        }
        const students = [...d.students];
        syncAllGpas(students, grades);
        const courses = [...d.courses];
        syncCourseEnrolled(courses, enrollments);
        return { ...d, enrollments, grades, students, courses };
      });
      return result;
    },
    [],
  );

  const unenrollStudent = useCallback((studentId: string, courseId: string) => {
    setData((d) => {
      const enrollments = d.enrollments.filter(
        (e) => !(e.studentId === studentId && e.courseId === courseId),
      );
      const grades = d.grades.filter((g) => !(g.studentId === studentId && g.courseId === courseId));
      const students = [...d.students];
      syncAllGpas(students, grades);
      const courses = [...d.courses];
      syncCourseEnrolled(courses, enrollments);
      return { ...d, enrollments, grades, students, courses };
    });
  }, []);

  const setGrade = useCallback((studentId: string, courseId: string, score: number) => {
    const clamped = Math.min(100, Math.max(0, score));
    setData((d) => {
      const grades = [...d.grades];
      const idx = grades.findIndex((g) => g.studentId === studentId && g.courseId === courseId);
      if (idx >= 0) grades[idx] = { ...grades[idx], score: clamped };
      else grades.push({ id: `grade-${Date.now()}`, studentId, courseId, score: clamped });
      const students = [...d.students];
      syncAllGpas(students, grades);
      return { ...d, grades, students };
    });
  }, []);

  const setAttendance = useCallback(
    (studentId: string, courseId: string, date: string, present: boolean) => {
      setData((d) => {
        const attendance = [...d.attendance];
        const idx = attendance.findIndex(
          (a) => a.studentId === studentId && a.courseId === courseId && a.date === date,
        );
        if (idx >= 0) attendance[idx] = { ...attendance[idx], present };
        else
          attendance.push({
            id: `att-${Date.now()}-${studentId}`,
            studentId,
            courseId,
            date,
            present,
          });
        return { ...d, attendance };
      });
    },
    [],
  );

  const getAttendance = useCallback(
    (studentId: string, courseId: string, date: string) => {
      const row = data.attendance.find(
        (a) => a.studentId === studentId && a.courseId === courseId && a.date === date,
      );
      return row?.present;
    },
    [data.attendance],
  );

  const updateFeePaid = useCallback((studentId: string, paid: number) => {
    setData((d) => ({
      ...d,
      fees: d.fees.map((f) =>
        f.studentId === studentId ? { ...f, paid: Math.min(f.totalFee, Math.max(0, paid)) } : f,
      ),
    }));
  }, []);

  const value: EduflowContextValue = {
    user,
    token,
    login,
    logout,
    data,
    visibleStudents,
    visibleCourses,
    enrollmentsForCourse,
    studentsInCourse,
    addStudent,
    updateStudent,
    deleteStudent,
    addCourse,
    updateCourse,
    deleteCourse,
    enrollStudent,
    unenrollStudent,
    setGrade,
    setAttendance,
    getAttendance,
    updateFeePaid,
    canManageStudents,
    canManageCourses,
    canGrade,
    isStudentView,
  };

  return <EduflowContext.Provider value={value}>{children}</EduflowContext.Provider>;
}

export function useEduflow(): EduflowContextValue {
  const ctx = useContext(EduflowContext);
  if (!ctx) throw new Error("useEduflow must be used within EduflowProvider");
  return ctx;
}
