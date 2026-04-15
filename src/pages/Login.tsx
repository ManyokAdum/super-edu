import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { GraduationCap, Loader2 } from "lucide-react";
import { useEduflow } from "@/context/EduflowContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Login() {
  const { user, login } = useEduflow();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (user) {
    return <Navigate to={from === "/login" ? "/" : from} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = login(email, password);
    setPending(false);
    if (!res.ok) setError(res.message);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <div className="lg:w-1/2 bg-sidebar text-sidebar-foreground p-10 lg:p-16 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-primary">
            <GraduationCap className="h-6 w-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-semibold leading-snug text-sidebar-primary-foreground">
              Super Student Management
            </h1>
            <p className="text-xs text-sidebar-muted">Sign in to continue</p>
          </div>
        </div>
        <div className="mt-12 lg:mt-0 max-w-md">
          <h2 className="font-heading text-3xl font-semibold text-sidebar-primary-foreground leading-tight">
            Run your campus operations in one place
          </h2>
          <p className="mt-4 text-sm text-sidebar-muted leading-relaxed">
            Sign in with a demo account. Data is stored locally in your browser for this prototype—swap in a real API when
            you are ready for production.
          </p>
        </div>
        <p className="text-xs text-sidebar-muted mt-12 hidden lg:block">
          © {new Date().getFullYear()} Super Student Management (demo)
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground">Sign in</h2>
            <p className="text-sm text-muted-foreground mt-1">Use a demo account below</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground space-y-2">
            <p className="font-medium text-card-foreground">Demo accounts</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <span className="text-card-foreground">Admin</span> — admin@eduflow.edu / Admin123!
              </li>
              <li>
                <span className="text-card-foreground">Teacher</span> — teacher@eduflow.edu / Teacher123!
              </li>
              <li>
                <span className="text-card-foreground">Student</span> — student@eduflow.edu / Student123!
              </li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="bg-background"
              />
              <p className="text-xs text-muted-foreground">Minimum 8 characters</p>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Session tokens expire after 7 days (demo). All data is stored locally in your browser.
          </p>
        </div>
      </div>
    </div>
  );
}
