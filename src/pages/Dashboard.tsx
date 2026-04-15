import { useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { EnrollmentChart } from "@/components/dashboard/EnrollmentChart";
import { DepartmentChart } from "@/components/dashboard/DepartmentChart";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { RecentStudents } from "@/components/dashboard/RecentStudents";
import { Users, BookOpen, GraduationCap, DollarSign } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { demoAccountHeadline } from "@/lib/demo-session-labels";

export default function Dashboard() {
  const { user, data, visibleStudents, isStudentView } = useEduflow();

  const subtitle = useMemo(() => {
    const headline = demoAccountHeadline(user?.role);
    return `Demo session: ${headline}. Metrics and lists follow this role's permissions.`;
  }, [user?.role]);

  const stats = useMemo(() => {
    const totalStudents = data.students.length;
    const activeCourses = data.courses.filter((c) => c.enrolled > 0).length;
    const facultyApprox = new Set(data.courses.map((c) => c.instructor)).size;
    const totalBilled = data.fees.reduce((a, f) => a + f.totalFee, 0);
    const totalPaid = data.fees.reduce((a, f) => a + f.paid, 0);
    const pctCollected = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;
    const feeLabel =
      totalPaid >= 1_000_000
        ? `$${(totalPaid / 1_000_000).toFixed(2)}M`
        : totalPaid >= 1000
          ? `$${Math.round(totalPaid / 1000)}K`
          : `$${totalPaid.toLocaleString()}`;

    if (isStudentView && visibleStudents[0]) {
      const s = visibleStudents[0];
      const enrolled = data.enrollments.filter((e) => e.studentId === s.id).length;
      const myFee = data.fees.find((f) => f.studentId === s.id);
      const balance = myFee ? myFee.totalFee - myFee.paid : 0;
      return [
        {
          title: "Your GPA",
          value: s.gpa.toFixed(2),
          change: `${enrolled} enrolled course${enrolled === 1 ? "" : "s"}`,
          changeType: "positive" as const,
          icon: GraduationCap,
        },
        {
          title: "Courses",
          value: String(enrolled),
          change: "This term",
          changeType: "neutral" as const,
          icon: BookOpen,
        },
        {
          title: "Program",
          value: s.year ? `Year ${s.year}` : "—",
          change: s.program,
          changeType: "neutral" as const,
          icon: Users,
        },
        {
          title: "Fee balance",
          value: `$${balance.toLocaleString()}`,
          change: myFee && myFee.paid >= myFee.totalFee ? "Paid in full" : "Outstanding if any",
          changeType: balance > 0 ? ("negative" as const) : ("positive" as const),
          icon: DollarSign,
        },
      ];
    }

    return [
      {
        title: "Total Students",
        value: totalStudents.toLocaleString(),
        change: "In directory",
        changeType: "positive" as const,
        icon: Users,
      },
      {
        title: "Active Courses",
        value: String(activeCourses),
        change: `${data.courses.length} total sections`,
        changeType: "positive" as const,
        icon: BookOpen,
      },
      {
        title: "Faculty (unique)",
        value: String(facultyApprox),
        change: "Distinct instructors on roster",
        changeType: "neutral" as const,
        icon: GraduationCap,
      },
      {
        title: "Fee collected",
        value: feeLabel,
        change: `${pctCollected}% of billed`,
        changeType: pctCollected >= 80 ? ("positive" as const) : ("neutral" as const),
        icon: DollarSign,
      },
    ];
  }, [data, visibleStudents, isStudentView]);

  return (
    <DashboardLayout title="Dashboard" subtitle={subtitle}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <StatCard
            key={s.title}
            title={s.title}
            value={s.value}
            change={s.change}
            changeType={s.changeType}
            icon={s.icon}
          />
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <EnrollmentChart />
        <DepartmentChart />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <AttendanceChart />
        <RecentStudents />
      </div>
    </DashboardLayout>
  );
}
