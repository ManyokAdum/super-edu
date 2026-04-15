import { useMemo } from "react";
import { useEduflow } from "@/context/EduflowContext";

export function RecentStudents() {
  const { data } = useEduflow();

  const recent = useMemo(() => {
    return [...data.students]
      .sort((a, b) => b.enrollmentDate.localeCompare(a.enrollmentDate))
      .slice(0, 5);
  }, [data.students]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 animate-fade-in">
      <h3 className="font-heading text-base font-semibold text-card-foreground">Recent Enrollments</h3>
      <p className="text-xs text-muted-foreground mt-1">Latest student registrations (by enrollment date)</p>
      <div className="mt-4 space-y-3">
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No students in directory.</p>
        ) : (
          recent.map((student) => (
            <div
              key={student.id}
              className="flex items-center justify-between rounded-lg p-3 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {student.firstName[0]}
                  {student.lastName[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-card-foreground">
                    {student.firstName} {student.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">{student.program}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  student.status === "Active"
                    ? "bg-success/10 text-success"
                    : student.status === "Graduated"
                      ? "bg-info/10 text-info"
                      : student.status === "Inactive"
                        ? "bg-warning/10 text-warning"
                        : "bg-destructive/10 text-destructive"
                }`}
              >
                {student.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
