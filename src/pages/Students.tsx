import { useState, useMemo, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useEduflow } from "@/context/EduflowContext";
import type { Student } from "@/data/mock-data";
import { Search, Filter, Plus, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const ITEMS_PER_PAGE = 8;

const studentFormSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Valid email required"),
  gender: z.enum(["Male", "Female", "Other"]),
  dob: z.string().min(1, "Date of birth is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  department: z.string().trim().min(1, "Department is required"),
  program: z.string().trim().min(1, "Program is required"),
  year: z.coerce.number().int().min(1).max(8),
  gpa: z.coerce.number().min(0).max(4),
  status: z.enum(["Active", "Inactive", "Graduated", "Suspended"]),
  enrollmentDate: z.string().min(1, "Enrollment date is required"),
});

type FormState = z.infer<typeof studentFormSchema>;

const emptyForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  gender: "Male",
  dob: "",
  phone: "",
  department: "",
  program: "",
  year: 1,
  gpa: 3.0,
  status: "Active",
  enrollmentDate: new Date().toISOString().slice(0, 10),
};

export default function Students() {
  const {
    data,
    isStudentView,
    canManageStudents,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useEduflow();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [deptFilter, setDeptFilter] = useState<string>("All");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const students = canManageStudents ? data.students : data.students;

  useEffect(() => {
    if (!dialogOpen) {
      setFormErrors({});
      setEditingId(null);
    }
  }, [dialogOpen]);

  if (isStudentView) {
    return <Navigate to="/" replace />;
  }

  const departments = useMemo(() => ["All", ...new Set(students.map((s) => s.department))], [students]);
  const statuses = ["All", "Active", "Inactive", "Graduated", "Suspended"];

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchSearch = `${s.firstName} ${s.lastName} ${s.studentId} ${s.email}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      const matchDept = deptFilter === "All" || s.department === deptFilter;
      return matchSearch && matchStatus && matchDept;
    });
  }, [students, search, statusFilter, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditingId(s.id);
    setForm({
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      gender: s.gender,
      dob: s.dob,
      phone: s.phone,
      department: s.department,
      program: s.program,
      year: s.year,
      gpa: s.gpa,
      status: s.status,
      enrollmentDate: s.enrollmentDate,
    });
    setDialogOpen(true);
  };

  const submitForm = () => {
    const parsed = studentFormSchema.safeParse(form);
    if (!parsed.success) {
      const err: Record<string, string> = {};
      parsed.error.issues.forEach((e) => {
        const k = e.path[0];
        if (typeof k === "string" && !err[k]) err[k] = e.message;
      });
      setFormErrors(err);
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setFormErrors({});
    if (editingId) {
      updateStudent(editingId, parsed.data);
      toast.success("Student updated.");
    } else {
      addStudent(parsed.data);
      toast.success("Student added.");
    }
    setDialogOpen(false);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteStudent(deleteId);
      toast.success("Student removed.");
    }
    setDeleteId(null);
  };

  return (
    <DashboardLayout title="Students" subtitle={`${filtered.length} students found`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              placeholder="Search students…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full sm:w-72 rounded-lg border border-input bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
 aria-label="Search students"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" aria-hidden />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Filter by status"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Filter by department"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
        {canManageStudents && (
          <Button onClick={openAdd} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" /> Add student
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center text-sm text-muted-foreground">
          No students match your filters. Try adjusting search or filters.
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Student
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  ID
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Department
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Year
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  GPA
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {student.firstName[0]}
                        {student.lastName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-card-foreground">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground font-mono">{student.studentId}</td>
                  <td className="px-5 py-3.5 text-sm text-card-foreground">{student.department}</td>
                  <td className="px-5 py-3.5 text-sm text-card-foreground">Year {student.year}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-sm font-semibold ${
                        student.gpa >= 3.7
                          ? "text-success"
                          : student.gpa >= 3.0
                            ? "text-foreground"
                            : "text-warning"
                      }`}
                    >
                      {student.gpa.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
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
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Row actions">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {canManageStudents && (
                          <>
                            <DropdownMenuItem onClick={() => openEdit(student)}>
                              <Pencil className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(student.id)}>
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                        {!canManageStudents && (
                          <DropdownMenuItem disabled>No actions (read-only)</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="icon" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i}
                variant={page === i + 1 ? "default" : "outline"}
                size="sm"
                className="min-w-8"
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit student" : "Add student"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              />
              {formErrors.firstName && <p className="text-xs text-destructive">{formErrors.firstName}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              />
              {formErrors.lastName && <p className="text-xs text-destructive">{formErrors.lastName}</p>}
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.gender}
                onChange={(e) =>
                  setForm((f) => ({ ...f, gender: e.target.value as FormState["gender"] }))
                }
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="dob">Date of birth</Label>
              <Input id="dob" type="date" value={form.dob} onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))} />
              {formErrors.dob && <p className="text-xs text-destructive">{formErrors.dob}</p>}
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
              {formErrors.phone && <p className="text-xs text-destructive">{formErrors.phone}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              />
              {formErrors.department && <p className="text-xs text-destructive">{formErrors.department}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="program">Program</Label>
              <Input id="program" value={form.program} onChange={(e) => setForm((f) => ({ ...f, program: e.target.value }))} />
              {formErrors.program && <p className="text-xs text-destructive">{formErrors.program}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                min={1}
                max={8}
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
              />
              {formErrors.year && <p className="text-xs text-destructive">{formErrors.year}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="gpa">GPA (manual if no course grades)</Label>
              <Input
                id="gpa"
                type="number"
                step="0.01"
                min={0}
                max={4}
                value={form.gpa}
                onChange={(e) => setForm((f) => ({ ...f, gpa: Number(e.target.value) }))}
              />
              {formErrors.gpa && <p className="text-xs text-destructive">{formErrors.gpa}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as FormState["status"] }))
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Graduated">Graduated</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="enrollmentDate">Enrollment date</Label>
              <Input
                id="enrollmentDate"
                type="date"
                value={form.enrollmentDate}
                onChange={(e) => setForm((f) => ({ ...f, enrollmentDate: e.target.value }))}
              />
              {formErrors.enrollmentDate && (
                <p className="text-xs text-destructive">{formErrors.enrollmentDate}</p>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitForm}>{editingId ? "Save changes" : "Add student"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete student?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the student, their enrollments, grades, and fee records from local storage. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
