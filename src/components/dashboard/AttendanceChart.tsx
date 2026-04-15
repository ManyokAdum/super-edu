import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { attendanceData } from "@/data/mock-data";

export function AttendanceChart() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 animate-fade-in">
      <h3 className="font-heading text-base font-semibold text-card-foreground">Weekly Attendance</h3>
      <p className="text-xs text-muted-foreground mt-1">This week's attendance rate (%)</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={attendanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(220, 9%, 46%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(220, 9%, 46%)" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(0, 0%, 100%)",
                border: "1px solid hsl(220, 13%, 91%)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: "12px" }} />
            <Bar dataKey="present" fill="hsl(152, 69%, 31%)" radius={[4, 4, 0, 0]} barSize={24} name="Present %" />
            <Bar dataKey="absent" fill="hsl(0, 72%, 51%)" radius={[4, 4, 0, 0]} barSize={24} name="Absent %" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
