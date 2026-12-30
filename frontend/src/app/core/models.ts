export type Role = 'STUDENT' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type CourseTheme = 'web' | 'app' | 'db' | 'ui' | 'ai' | 'full';

export interface Course {
  id: number;
  slug: string;
  title: string;
  titleKm: string | null;
  level: string;
  summary: string;
  description: string;
  durationWeeks: number;
  lessons: number;
  highlight: string;
  theme: CourseTheme;
  priceUsd: number;
  syllabus: string[];
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: { enrollments: number };
}

export type CourseInput = Omit<Course, 'id' | 'createdAt' | 'updatedAt' | '_count'>;

export type EnrollmentType = 'TRIAL' | 'CONTACT';
export type EnrollmentStatus = 'NEW' | 'CONTACTED' | 'ENROLLED' | 'CANCELLED';

export interface Enrollment {
  id: number;
  type: EnrollmentType;
  status: EnrollmentStatus;
  fullName: string;
  email: string;
  phone: string | null;
  message: string | null;
  courseId: number | null;
  userId: number | null;
  createdAt: string;
  course?: Pick<Course, 'id' | 'slug' | 'title'> | null;
}

export interface EnrollmentInput {
  type: EnrollmentType;
  fullName: string;
  email: string;
  phone?: string;
  message?: string;
  courseId?: number | null;
}

export interface AdminStats {
  courses: number;
  publishedCourses: number;
  students: number;
  enrollments: number;
  newEnrollments: number;
  byStatus: Record<EnrollmentStatus, number>;
  recent: Enrollment[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
