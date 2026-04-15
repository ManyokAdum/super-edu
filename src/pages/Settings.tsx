import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useEduflow } from "@/context/EduflowContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Settings() {
  const { user } = useEduflow();

  return (
    <DashboardLayout title="Settings" subtitle="Account overview and preferences (demo)">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-border bg-card p-6 animate-fade-in">
          <h3 className="font-heading text-base font-semibold text-card-foreground">Profile</h3>
          <p className="text-xs text-muted-foreground mt-1">Loaded from your current session</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Full name</label>
              <p className="mt-1 rounded-lg border border-input bg-muted/30 px-3 py-2 text-sm text-foreground">
                {user?.name ?? "—"}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <p className="mt-1 rounded-lg border border-input bg-muted/30 px-3 py-2 text-sm text-foreground">
                {user?.email ?? "—"}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Role</label>
              <p className="mt-1 rounded-lg border border-input bg-muted/30 px-3 py-2 text-sm text-foreground capitalize">
                {user?.role ?? "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 animate-fade-in">
          <h3 className="font-heading text-base font-semibold text-card-foreground">System</h3>
          <p className="text-xs text-muted-foreground mt-1">Demo-only fields — not persisted</p>
          <div className="mt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-card-foreground">Institution name</p>
                <p className="text-xs text-muted-foreground">Displayed across the app shell</p>
              </div>
              <input
                defaultValue="Super Student Management"
                className="w-full sm:w-64 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
                readOnly
                aria-label="Institution name (read only in demo)"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-card-foreground">Academic year</p>
                <p className="text-xs text-muted-foreground">Current academic year</p>
              </div>
              <input
                defaultValue="2025-2026"
                className="w-full sm:w-64 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
                readOnly
                aria-label="Academic year (read only in demo)"
              />
            </div>
          </div>
        </div>

               <Button type="button" onClick={() => toast.message("Demo build: preferences are not saved to a server.")}>
          Save changes
        </Button>
      </div>
    </DashboardLayout>
  );
}
