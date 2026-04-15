import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Bell, Info, AlertTriangle, CheckCircle } from "lucide-react";

const notifications = [
  { id: 1, type: "info", title: "Semester Registration Open", message: "Spring 2026 registration begins April 20. Advise students to review prerequisites.", time: "2 hours ago", read: false },
  { id: 2, type: "warning", title: "Fee Deadline Approaching", message: "243 students have pending fee payments. Deadline: April 30, 2026.", time: "5 hours ago", read: false },
  { id: 3, type: "success", title: "Grades Published", message: "Midterm grades for Fall 2025 have been published successfully.", time: "1 day ago", read: true },
  { id: 4, type: "info", title: "Faculty Meeting Scheduled", message: "Department heads meeting on Friday at 2:00 PM in Conference Room B.", time: "2 days ago", read: true },
  { id: 5, type: "warning", title: "Low Attendance Alert", message: "5 students in CS301 have attendance below 75%. Action required.", time: "3 days ago", read: true },
];

const iconMap = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle,
};

const colorMap = {
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
  success: "bg-success/10 text-success",
};

export default function Notifications() {
  return (
    <DashboardLayout title="Notifications" subtitle="Stay updated with important announcements">
      <div className="space-y-3">
        {notifications.map((n) => {
          const Icon = iconMap[n.type as keyof typeof iconMap];
          return (
            <div key={n.id} className={`flex items-start gap-4 rounded-xl border border-border bg-card p-5 animate-fade-in transition-colors ${!n.read ? "border-l-4 border-l-primary" : ""}`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorMap[n.type as keyof typeof colorMap]}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-semibold text-card-foreground">{n.title}</h3>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{n.time}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
