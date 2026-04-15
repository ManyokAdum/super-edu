import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EnrollmentChart } from "@/components/dashboard/EnrollmentChart";
import { DepartmentChart } from "@/components/dashboard/DepartmentChart";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { FileText, Download } from "lucide-react";

const reportTypes = [
  { name: "Student Performance Report", desc: "GPA distribution, pass rates, and academic standings", format: "PDF" },
  { name: "Attendance Summary", desc: "Monthly attendance rates by department and course", format: "CSV" },
  { name: "Financial Summary", desc: "Fee collection status, outstanding balances, revenue", format: "PDF" },
  { name: "Enrollment Report", desc: "New enrollments, withdrawals, department breakdown", format: "CSV" },
];

export default function Reports() {
  return (
    <DashboardLayout title="Reports & Analytics" subtitle="Generate and export institutional reports">
      {/* Quick Export */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reportTypes.map((r) => (
          <div key={r.name} className="rounded-xl border border-border bg-card p-5 animate-fade-in hover:shadow-md transition-shadow">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <h3 className="mt-3 font-heading text-sm font-semibold text-card-foreground">{r.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
            <button className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
              <Download className="h-3.5 w-3.5" /> Export {r.format}
            </button>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <EnrollmentChart />
        <DepartmentChart />
      </div>
      <div className="mt-5">
        <AttendanceChart />
      </div>
    </DashboardLayout>
  );
}
