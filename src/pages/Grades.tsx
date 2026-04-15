import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useEduflow } from "@/context/EduflowContext";
import { letterFromGpa, standingFromGpa } from "@/lib/gpa";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Grades() {
  const { data, visibleStudents, canGrade, setGrade, isStudentView } = useEduflow();
  const [courseFilter, setCourseFilter] = useState<string>("All");
  const [draftScores, setDraftScores] = useState<Record<string, string>>({});

  const rows = useMemo(() => {
    const list: { studentId: string; courseId: string; score: number; studentName: string; courseCode: string }[] = [];
    data.grades.forEach((g) => {
      const st = data.students.find((s) => s.id === g.studentId);
      const co = data.courses.find((c) => c.id === g.courseId);
      if (!st || !co) return;
      if (!visibleStudents.some((s) => s.id === st.id)) return;
      if (courseFilter !== "All" && g.courseId !== courseFilter) return;
      list.push({
        studentId: g.studentId,
        courseId: g.courseId,
        score: g.score,
        studentName: `${st.firstName} ${st.lastName}`,
        courseCode: co.code,
      });
    });
    return list.sort((a, b) => a.studentName.localeCompare(b.studentName) || a.courseCode.localeCompare(b.courseCode));
  }, [data.grades, data.students, data.courses, visibleStudents, courseFilter]);

  const studentSummary = useMemo(() => {
    return visibleStudents.map((s) => ({
      student: s,
      letter: letterFromGpa(s.gpa),
      standing: standingFromGpa(s.gpa),
    }));
  }, [visibleStudents]);

  const key = (sid: string, cid: string) => `${sid}:${cid}`;

  const applyScore = (studentId: string, courseId: string) => {
    const k = key(studentId, courseId);
    const raw = draftScores[k];
    const num = raw === undefined ? NaN : Number(raw);
    if (Number.isNaN(num) || raw === "") {
      toast.error("Enter a number between 0 and 100.");
      return;
    }
    setGrade(studentId, courseId, num);
    setDraftScores((d) => {
      const next = { ...d };
      delete next[k];
      return next;
    });
    toast.success("Grade saved.");
  };

  return (
    <DashboardLayout
      title="Grades & Results"
      subtitle={isStudentView ? "Your academic performance" : "View and update scores (0–100)"}
    >
      {!isStudentView && (
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-4">
          <label className="text-sm text-muted-foreground shrink-0" htmlFor="course-filter">
            Filter by course
          </label>
          <select
            id="course-filter"
            className="h-9 max-w-xs rounded-md border border-input bg-background px-3 text-sm"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="All">All courses</option>
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-border bg-card animate-fade-in">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Student
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Course
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Score %
              </th>
              {canGrade && (
                <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Update
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={canGrade ? 4 : 3} className="px-5 py-10 text-center text-sm text-muted-foreground">
                  No grades for this view yet. Enroll students and scores will appear; teachers can add scores.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const k = key(r.studentId, r.courseId);
                return (
                  <tr key={k} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-card-foreground">{r.studentName}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{r.courseCode}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-sm font-bold text-foreground">{Math.round(r.score)}</span>
                    </td>
                    {canGrade && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          <Input
                            className="h-8 w-20"
                            type="number"
                            min={0}
                            max={100}
                            placeholder={String(Math.round(r.score))}
                            value={draftScores[k] ?? ""}
                            onChange={(e) => setDraftScores((d) => ({ ...d, [k]: e.target.value }))}
                            aria-label={`Score for ${r.studentName} ${r.courseCode}`}
                          />
                          <Button size="sm" variant="secondary" type="button" onClick={() => applyScore(r.studentId, r.courseId)}>
                            Save
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-8">
        <h2 className="font-heading text-base font-semibold text-foreground mb-3">GPA summary</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[520px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Student
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Program
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  GPA
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Letter
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Standing
                </th>
              </tr>
            </thead>
            <tbody>
              {studentSummary.map(({ student, letter, standing }) => (
                <tr key={student.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {student.firstName[0]}
                        {student.lastName[0]}
                      </div>
                      <p className="text-sm font-medium text-card-foreground">
                        {student.firstName} {student.lastName}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{student.program}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`text-sm font-bold ${
                        student.gpa >= 3.7 ? "text-success" : student.gpa >= 3.0 ? "text-foreground" : "text-warning"
                      }`}
                    >
                      {student.gpa.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center text-sm font-semibold text-card-foreground">{letter}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        standing === "Dean's List"
                          ? "bg-success/10 text-success"
                          : standing === "Good Standing"
                            ? "bg-info/10 text-info"
                            : "bg-warning/10 text-warning"
                      }`}
                    >
                      {standing}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
