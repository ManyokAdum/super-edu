import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { DollarSign, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { FeeRecord } from "@/types/eduflow";

function feeStatus(f: FeeRecord): "Paid" | "Partial" | "Pending" {
  if (f.paid >= f.totalFee) return "Paid";
  if (f.paid > 0) return "Partial";
  return "Pending";
}

export default function Fees() {
  const { data, visibleStudents, canManageStudents, updateFeePaid, user } = useEduflow();
  const [draftPaid, setDraftPaid] = useState<Record<string, string>>({});

  const rows = useMemo(() => {
    const allowed = new Set(visibleStudents.map((s) => s.id));
    return data.fees
      .filter((f) => allowed.has(f.studentId))
      .map((f) => {
        const student = data.students.find((s) => s.id === f.studentId);
        if (!student) return null;
        return { ...f, student, status: feeStatus(f) };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);
  }, [data.fees, data.students, visibleStudents]);

  const stats = useMemo(() => {
    const totalCollected = rows.reduce((a, r) => a + r.paid, 0);
    const totalBilled = rows.reduce((a, r) => a + r.totalFee, 0);
    const paidFull = rows.filter((r) => r.status === "Paid").length;
    const partial = rows.filter((r) => r.status === "Partial").length;
    const pending = rows.filter((r) => r.status === "Pending").length;
    const n = rows.length || 1;
    return {
      totalCollected,
      totalBilled,
      paidFull,
      partial,
      pending,
      pctPaid: totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0,
      n,
    };
  }, [rows]);

  const applyPaid = (studentId: string, totalFee: number) => {
    const raw = draftPaid[studentId];
    const num = raw === undefined || raw === "" ? NaN : Number(raw);
    if (Number.isNaN(num) || num < 0) {
      toast.error("Enter a valid payment amount.");
      return;
    }
    updateFeePaid(studentId, Math.min(totalFee, num));
    setDraftPaid((d) => {
      const next = { ...d };
      delete next[studentId];
      return next;
    });
    toast.success("Payment recorded.");
  };

  const roleNote =
    user?.role === "student"
      ? "Your fee account"
      : user?.role === "teacher"
        ? "Student accounts (view only)"
        : "All student accounts";

  return (
    <DashboardLayout title="Fees & Payments" subtitle={roleNote}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total collected (this view)"
          value={`$${stats.totalCollected.toLocaleString()}`}
          change={`${stats.pctPaid}% of billed`}
          changeType="positive"
          icon={DollarSign}
        />
        <StatCard
          title="Fully paid"
          value={String(stats.paidFull)}
          change={`${Math.round((stats.paidFull / stats.n) * 100)}% of ${stats.n} rows`}
          changeType="positive"
          icon={CheckCircle}
        />
        <StatCard
          title="Partial"
          value={String(stats.partial)}
          change="Outstanding balance"
          changeType="neutral"
          icon={Clock}
        />
        <StatCard
          title="Pending"
          value={String(stats.pending)}
          change="No payments yet"
          changeType={stats.pending > 0 ? "negative" : "neutral"}
          icon={AlertCircle}
        />
      </div>

      <div className="mt-6 overflow-x-auto overflow-hidden rounded-xl border border-border bg-card animate-fade-in">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Student
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">ID</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total Fee
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Paid</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Balance
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Status
              </th>
              {canManageStudents && (
                <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Record payment
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={canManageStudents ? 7 : 6} className="px-5 py-10 text-center text-sm text-muted-foreground">
                  No fee records for this view.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.studentId} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-medium text-card-foreground">
                    {r.student.firstName} {r.student.lastName}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground font-mono">{r.student.studentId}</td>
                  <td className="px-5 py-3.5 text-sm text-card-foreground text-right">${r.totalFee.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm text-card-foreground text-right">${r.paid.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-right">
                    ${(r.totalFee - r.paid).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        r.status === "Paid"
                          ? "bg-success/10 text-success"
                          : r.status === "Partial"
                            ? "bg-warning/10 text-warning"
                            : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  {canManageStudents && (
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        <Input
                          className="h-8 w-24"
                          type="number"
                          min={0}
                          placeholder="Amount"
                          value={draftPaid[r.studentId] ?? ""}
                          onChange={(e) =>
                            setDraftPaid((d) => ({
                              ...d,
                              [r.studentId]: e.target.value,
                            }))
                          }
                          aria-label={`Payment for ${r.student.firstName}`}
                        />
                        <Button type="button" size="sm" variant="secondary" onClick={() => applyPaid(r.studentId, r.totalFee)}>
                          Apply
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
