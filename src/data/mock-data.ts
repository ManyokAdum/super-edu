export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  phone: string;
  department: string;
  program: string;
  year: number;
  gpa: number;
  status: "Active" | "Inactive" | "Graduated" | "Suspended";
  enrollmentDate: string;
  avatar?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  instructor: string;
  enrolled: number;
  capacity: number;
  semester: string;
  status: "Active" | "Completed" | "Upcoming";
}

export const students: Student[] = [
  { id: "1", firstName: "Amara", lastName: "Okafor", email: "amara.okafor@uni.edu", studentId: "STU-2024-001", gender: "Female", dob: "2002-03-15", phone: "+1 555-0101", department: "Computer Science", program: "BSc Computer Science", year: 3, gpa: 3.78, status: "Active", enrollmentDate: "2022-09-01" },
  { id: "2", firstName: "James", lastName: "Chen", email: "james.chen@uni.edu", studentId: "STU-2024-002", gender: "Male", dob: "2001-07-22", phone: "+1 555-0102", department: "Engineering", program: "BEng Mechanical", year: 4, gpa: 3.45, status: "Active", enrollmentDate: "2021-09-01" },
  { id: "3", firstName: "Sofia", lastName: "Martinez", email: "sofia.martinez@uni.edu", studentId: "STU-2024-003", gender: "Female", dob: "2003-01-10", phone: "+1 555-0103", department: "Business", program: "BBA Finance", year: 2, gpa: 3.92, status: "Active", enrollmentDate: "2023-09-01" },
  { id: "4", firstName: "Kwame", lastName: "Asante", email: "kwame.asante@uni.edu", studentId: "STU-2024-004", gender: "Male", dob: "2002-11-05", phone: "+1 555-0104", department: "Computer Science", program: "BSc Data Science", year: 3, gpa: 3.61, status: "Active", enrollmentDate: "2022-09-01" },
  { id: "5", firstName: "Yuki", lastName: "Tanaka", email: "yuki.tanaka@uni.edu", studentId: "STU-2024-005", gender: "Female", dob: "2001-05-18", phone: "+1 555-0105", department: "Arts", program: "BA Psychology", year: 4, gpa: 3.85, status: "Active", enrollmentDate: "2021-09-01" },
  { id: "6", firstName: "Liam", lastName: "O'Brien", email: "liam.obrien@uni.edu", studentId: "STU-2024-006", gender: "Male", dob: "2003-08-30", phone: "+1 555-0106", department: "Engineering", program: "BEng Civil", year: 2, gpa: 3.12, status: "Active", enrollmentDate: "2023-09-01" },
  { id: "7", firstName: "Fatima", lastName: "Al-Rashid", email: "fatima.alrashid@uni.edu", studentId: "STU-2024-007", gender: "Female", dob: "2002-02-14", phone: "+1 555-0107", department: "Medicine", program: "MBBS", year: 3, gpa: 3.95, status: "Active", enrollmentDate: "2022-09-01" },
  { id: "8", firstName: "Diego", lastName: "Rivera", email: "diego.rivera@uni.edu", studentId: "STU-2024-008", gender: "Male", dob: "2000-12-01", phone: "+1 555-0108", department: "Computer Science", program: "MSc AI", year: 1, gpa: 3.70, status: "Active", enrollmentDate: "2024-09-01" },
  { id: "9", firstName: "Emma", lastName: "Johansson", email: "emma.johansson@uni.edu", studentId: "STU-2024-009", gender: "Female", dob: "2002-06-25", phone: "+1 555-0109", department: "Business", program: "BBA Marketing", year: 3, gpa: 3.33, status: "Inactive", enrollmentDate: "2022-09-01" },
  { id: "10", firstName: "Raj", lastName: "Patel", email: "raj.patel@uni.edu", studentId: "STU-2024-010", gender: "Male", dob: "2001-09-12", phone: "+1 555-0110", department: "Engineering", program: "BEng Electrical", year: 4, gpa: 3.55, status: "Graduated", enrollmentDate: "2021-09-01" },
];

export const courses: Course[] = [
  { id: "1", code: "CS301", name: "Data Structures & Algorithms", department: "Computer Science", credits: 4, instructor: "Dr. Sarah Kim", enrolled: 45, capacity: 60, semester: "Fall 2025", status: "Active" },
  { id: "2", code: "ENG201", name: "Thermodynamics", department: "Engineering", credits: 3, instructor: "Prof. Alan Wright", enrolled: 38, capacity: 40, semester: "Fall 2025", status: "Active" },
  { id: "3", code: "BUS105", name: "Financial Accounting", department: "Business", credits: 3, instructor: "Dr. Maria Lopez", enrolled: 55, capacity: 60, semester: "Fall 2025", status: "Active" },
  { id: "4", code: "CS405", name: "Machine Learning", department: "Computer Science", credits: 4, instructor: "Dr. Wei Zhang", enrolled: 30, capacity: 35, semester: "Fall 2025", status: "Active" },
  { id: "5", code: "MED301", name: "Human Anatomy II", department: "Medicine", credits: 5, instructor: "Dr. Helen Foster", enrolled: 28, capacity: 30, semester: "Fall 2025", status: "Active" },
  { id: "6", code: "PSY201", name: "Cognitive Psychology", department: "Arts", credits: 3, instructor: "Dr. Nina Park", enrolled: 42, capacity: 50, semester: "Fall 2025", status: "Active" },
];

export const departmentStats = [
  { name: "Computer Science", students: 320, color: "hsl(173, 58%, 39%)" },
  { name: "Engineering", students: 280, color: "hsl(217, 91%, 60%)" },
  { name: "Business", students: 245, color: "hsl(38, 92%, 50%)" },
  { name: "Medicine", students: 180, color: "hsl(0, 72%, 51%)" },
  { name: "Arts", students: 150, color: "hsl(152, 69%, 31%)" },
];

export const enrollmentTrend = [
  { month: "Sep", students: 980 },
  { month: "Oct", students: 1020 },
  { month: "Nov", students: 1050 },
  { month: "Dec", students: 1035 },
  { month: "Jan", students: 1100 },
  { month: "Feb", students: 1140 },
  { month: "Mar", students: 1175 },
];

export const attendanceData = [
  { day: "Mon", present: 89, absent: 11 },
  { day: "Tue", present: 92, absent: 8 },
  { day: "Wed", present: 85, absent: 15 },
  { day: "Thu", present: 91, absent: 9 },
  { day: "Fri", present: 78, absent: 22 },
];
