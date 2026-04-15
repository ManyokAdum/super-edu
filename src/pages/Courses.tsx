import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useEduflow } from "@/context/EduflowContext";
import type { Course } from "@/data/mock-data";
import { Plus, Users, Clock, Settings2, UserPlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";
import { ScrollArea } from "@/components/ui/scroll-area";

const courseSchema = z.object({
  code: z.string().trim().min(1, "Code required"),
  name: z.string().trim().min(1, "Name required"),
  department: z.string().trim().min(1, "Department required"),
  credits: z.coerce.number().min(1).max(12),
  instructor: z.string().trim().min(1, "Instructor required"),
  capacity: z.coerce.number().min(1).max(500),
  semester: z.string().trim().min(1, "Semester required"),
  status: z.enum(["Active", "Completed", "Upcoming"]),
});

type CourseForm = z.infer<typeof courseSchema>;

const emptyCourse: CourseForm = {
  code: "",
  name: "",
  department: "",
  credits: 3,
  instructor: "",
  capacity: 40,
  semester: "Fall 2025",
  status: "Active",
};

export default function Courses() {
  const {
    data,
    visibleCourses,
    canManageCourses,
    canGrade,
    addCourse,
    updateCourse,
    deleteCourse,
    enrollStudent,
    unenrollStudent,
    studentsInCourse,
  } = useEduflow();

  const courses = visibleCourses;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyCourse);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [enrollCourseId, setEnrollCourseId] = useState<string | null>(null);
  const [studentPick, setStudentPick] = useState("");

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyCourse);
    setDialogOpen(true);
  };

  const openEdit = (c: Course) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      name: c.name,
      department: c.department,
      credits: c.credits,
      instructor: c.instructor,
      capacity: c.capacity,
      semester: c.semester,
      status: c.status,
    });
    setDialogOpen(true);
  };

  const submit = () => {
    const parsed = courseSchema.safeParse(form);
    if (!parsed.success) {
      const err: Record<string, string> = {};
      parsed.error.issues.forEach((e) => {
        const k = e.path[0];
        if (typeof k === "string" && !err[k]) err[k] = e.message;
      });
      setFormErrors(err);
      toast.error("Check highlighted fields.");
      return;
    }
    setFormErrors({});
    if (editingId) {
      updateCourse(editingId, parsed.data);
      toast.success("Course updated.");
    } else {
      addCourse(parsed.data);
      toast.success("Course created.");
    }
    setDialogOpen(false);
  };

  const enrolledList = useMemo(() => {
    if (!enrollCourseId) return [];
    return studentsInCourse(enrollCourseId);
  }, [enrollCourseId, studentsInCourse, data.students, data.enrollments]);

  const handleEnroll = () => {
    if (!enrollCourseId || !studentPick) return;
    const res = enrollStudent(studentPick, enrollCourseId);
    if (!res.ok) toast.error(res.message);
    else toast.success("Student enrolled.");
    setStudentPick("");
  };

  return (
    <DashboardLayout title="Courses" subtitle="Manage courses and enrollments">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{courses.length} courses</p>
        {canManageCourses && (
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 mr-2" /> Add course
          </Button>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center text-sm text-muted-foreground">
          No courses to show. Enroll in courses from the admin account or add a new course.
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-shadow animate-fade-in flex flex-col"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {course.code}
                  </span>
                  <h3 className="mt-2 font-heading text-sm font-semibold text-card-foreground leading-snug">
                    {course.name}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">{course.department}</p>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    course.status === "Active"
                      ? "bg-success/10 text-success"
                      : course.status === "Completed"
                        ? "bg-muted text-muted-foreground"
                        : "bg-info/10 text-info"
                  }`}
                >
                  {course.status}
                </span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Instructor: <span className="text-card-foreground font-medium">{course.instructor}</span>
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {course.enrolled}/{course.capacity}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {course.credits} cr.
                </div>
                <span>{course.semester}</span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-muted">
                <div
                  className="h-1.5 rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, (course.enrolled / course.capacity) * 100)}%` }}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(canManageCourses || canGrade) && (
                  <Button variant="outline" size="sm" onClick={() => setEnrollCourseId(course.id)}>
                    <UserPlus className="h-3.5 w-3.5 mr-1" />
                    Enroll
                  </Button>
                )}
                {canManageCourses && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => openEdit(course)}>
                      <Settings2 className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleteId(course.id)}>
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit course" : "New course"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Code</Label>
              <Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} />
              {formErrors.code && <p className="text-xs text-destructive">{formErrors.code}</p>}
            </div>
            <div className="space-y-1">
              <Label>Credits</Label>
              <Input
                type="number"
                value={form.credits}
                onChange={(e) => setForm((f) => ({ ...f, credits: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
            </div>
            <div className="space-y-1">
              <Label>Department</Label>
              <Input value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Instructor</Label>
              <Input value={form.instructor} onChange={(e) => setForm((f) => ({ ...f, instructor: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Capacity</Label>
              <Input
                type="number"
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-1">
              <Label>Semester</Label>
              <Input value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Status</Label>
              <select
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as CourseForm["status"] }))}
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Upcoming">Upcoming</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!enrollCourseId} onOpenChange={(o) => !o && setEnrollCourseId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enrollment</DialogTitle>
          </DialogHeader>
          {enrollCourseId && (
            <p className="text-sm text-muted-foreground">
              Course:{" "}
              <span className="font-medium text-foreground">
                {data.courses.find((c) => c.id === enrollCourseId)?.name}
              </span>
            </p>
          )}
          <div className="space-y-2">
            <Label>Add student</Label>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={studentPick}
              onChange={(e) => setStudentPick(e.target.value)}
            >
              <option value="">Select student…</option>
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.studentId})
                </option>
              ))}
            </select>
            <Button className="w-full" type="button" onClick={handleEnroll} disabled={!studentPick}>
              Enroll selected student
            </Button>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Enrolled ({enrolledList.length})</p>
            <ScrollArea className="h-40 rounded-md border border-border p-2">
              <ul className="space-y-2 text-sm">
                {enrolledList.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2">
                    <span>
                      {s.firstName} {s.lastName}
                    </span>
                    {(canManageCourses || canGrade) && enrollCourseId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive h-7"
                        onClick={() => {
                          unenrollStudent(s.id, enrollCourseId);
                          toast.message("Student removed from course.");
                        }}
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEnrollCourseId(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete course?</AlertDialogTitle>
            <AlertDialogDescription>
              Removes the course and related enrollments, grades, and attendance for this prototype.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) deleteCourse(deleteId);
                setDeleteId(null);
                toast.success("Course deleted.");
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
