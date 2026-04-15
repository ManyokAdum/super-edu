import { DashboardLayout } from "@/components/layout/DashboardLayout";

const schedule = [
  { time: "08:00", mon: "CS301 — Room A1", tue: "", wed: "CS301 — Room A1", thu: "", fri: "CS301 — Room A1" },
  { time: "09:00", mon: "", tue: "ENG201 — Lab B3", wed: "", thu: "ENG201 — Lab B3", fri: "" },
  { time: "10:00", mon: "BUS105 — Room C2", tue: "PSY201 — Room D1", wed: "BUS105 — Room C2", thu: "PSY201 — Room D1", fri: "" },
  { time: "11:00", mon: "", tue: "", wed: "CS405 — Lab A2", thu: "", fri: "CS405 — Lab A2" },
  { time: "13:00", mon: "MED301 — Hall E1", tue: "MED301 — Hall E1", wed: "", thu: "MED301 — Hall E1", fri: "" },
  { time: "14:00", mon: "", tue: "", wed: "ENG201 — Lab B3", thu: "", fri: "BUS105 — Room C2" },
  { time: "15:00", mon: "PSY201 — Room D1", tue: "CS405 — Lab A2", wed: "", thu: "", fri: "" },
];

const days = ["mon", "tue", "wed", "thu", "fri"] as const;
const dayLabels = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday" };

export default function Timetable() {
  return (
    <DashboardLayout title="Timetable" subtitle="Weekly class schedule — Fall 2025">
      <div className="overflow-x-auto rounded-xl border border-border bg-card animate-fade-in">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider w-20">Time</th>
              {days.map((d) => (
                <th key={d} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{dayLabels[d]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.map((row, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-sm font-medium text-card-foreground">{row.time}</td>
                {days.map((d) => (
                  <td key={d} className="px-4 py-3">
                    {row[d] ? (
                      <div className="rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
                        {row[d]}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
