import { students as seedStudents, courses as seedCourses } from "@/data/mock-data";
import type { Student, Course } from "@/data/mock-data";
import type { AppData, CourseGrade, Enrollment, FeeRecord } from "@/types/eduflow";
import { percentageToGpa } from "@/lib/gpa";

function nextStudentId(students: Student[]): string {
  const nums = students
    .map((s) => {
      const m = s.studentId.match(/STU-\d{4}-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `STU-2026-${String(next).padStart(3, "0")}`;
}

export { nextStudentId };

function hashPaid(index: number): number {
  if (index % 3 === 0) return 12500;
  if (index % 3 === 1) return 8000;
  return 0;
}

/** Initial dataset when localStorage is empty */
export function createSeedData(): AppData {
  const students: Student[] = JSON.parse(JSON.stringify(seedStudents)) as Student[];
  const courses: Course[] = JSON.parse(JSON.stringify(seedCourses)) as Course[];

  const enrollments: Enrollment[] = [];
  students.forEach((s, i) => {
    const c = courses[i % courses.length];
    enrollments.push({ studentId: s.id, courseId: c.id });
    const c2 = courses[(i + 2) % courses.length];
    if (c2.id !== c.id) enrollments.push({ studentId: s.id, courseId: c2.id });
  });

  const grades: CourseGrade[] = [];
  let g = 0;
  enrollments.forEach((e) => {
    const st = students.find((x) => x.id === e.studentId);
    if (!st) return;
    const base = Math.min(100, Math.max(55, Math.round((st.gpa / 4) * 100 + (g % 5) - 2)));
    grades.push({
      id: `grade-${++g}`,
      studentId: e.studentId,
      courseId: e.courseId,
      score: base,
    });
  });

  const fees: FeeRecord[] = students.map((s, i) => ({
    studentId: s.id,
    totalFee: 12500,
    paid: hashPaid(i),
  }));

  syncAllGpas(students, grades);

  courses.forEach((c) => {
    const n = enrollments.filter((e) => e.courseId === c.id).length;
    c.enrolled = n;
  });

  return { students, courses, enrollments, grades, attendance: [], fees };
}

export function syncAllGpas(students: Student[], grades: CourseGrade[]): void {
  students.forEach((s) => {
    const scores = grades.filter((g) => g.studentId === s.id).map((g) => g.score);
    if (scores.length) {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      s.gpa = percentageToGpa(avg);
    }
  });
}

export function syncCourseEnrolled(courses: Course[], enrollments: Enrollment[]): void {
  courses.forEach((c) => {
    c.enrolled = enrollments.filter((e) => e.courseId === c.id).length;
  });
}
