import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { Check, X } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function Attendance() {
  const {
    visibleCourses,
    studentsInCourse,
    setAttendance,
    getAttendance,
    isStudentView,
    canGrade,
  } = useEduflow();

  const [courseId, setCourseId] = useState<string>("");
  const [dateStr, setDateStr] = useState(todayIso);

  useEffect(() => {
    if (!courseId && visibleCourses.length) {
      setCourseId(visibleCourses[0].id);
    }
  }, [visibleCourses, courseId]);

  const roster = useMemo(() => {
    if (!courseId) return [];
    return studentsInCourse(courseId);
  }, [courseId, studentsInCourse]);

  const selectedCourse = visibleCourses.find((c) => c.id === courseId);
  const todayLabel = new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const mark = (studentId: string, present: boolean) => {
    if (!courseId || !canGrade) return;
    setAttendance(studentId, courseId, dateStr, present);
    toast.success(present ? "Marked present." : "Marked absent.");
  };

  if (isStudentView) {
    return (
      <DashboardLayout title="Attendance" subtitle="Attendance marking is available to faculty and administrators.">
        <p className="text-sm text-muted-foreground">
          Your attendance records are maintained by your instructors. Contact your course lead if you see a discrepancy.
        </p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Attendance" subtitle={todayLabel}>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-end mb-5">
        <div className="flex flex-col gap-1">
          <label htmlFor="att-course" className="text-xs font-medium text-muted-foreground">
            Course
          </label>
          <select
            id="att-course"
            className="h-9 min-w-[240px] rounded-md border border-input bg-background px-3 text-sm"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
          >
            {visibleCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="att-date" className="text-xs font-medium text-muted-foreground">
            Session date
          </label>
          <input
            id="att-date"
            type="date"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <AttendanceChart />
        <div className="rounded-xl border border-border bg-card p-5 animate-fade-in">
          <h3 className="font-heading text-base font-semibold text-card-foreground">Mark attendance</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {selectedCourse ? `${selectedCourse.code} — ${selectedCourse.name}` : "Select a course"}
          </p>
          {!canGrade ? (
            <p className="mt-4 text-sm text-muted-foreground">You do not have permission to edit attendance.</p>
          ) : visibleCourses.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No courses available.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {roster.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">No students enrolled in this course.</p>
              ) : (
                roster.map((student) => {
                  const st = getAttendance(student.id, courseId, dateStr);
                  return (
                    <div
                      key={student.id}
                      className="flex items-center justify-between rounded-lg p-3 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {student.firstName[0]}
                          {student.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-card-foreground truncate">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono">{student.studentId}</p>
                          {st === true && (
                            <span className="text-xs text-success">Present</span>
                          )}
                          {st === false && (
                            <span className="text-xs text-destructive">Absent</span>
                          )}
                          {st === undefined && (
                            <span className="text-xs text-muted-foreground">Not marked</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 bg-success/10 text-success hover:bg-success/20"
                          aria-label={`Mark ${student.firstName} present`}
                          onClick={() => mark(student.id, true)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 bg-destructive/10 text-destructive hover:bg-destructive/20"
                          aria-label={`Mark ${student.firstName} absent`}
                          onClick={() => mark(student.id, false)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
