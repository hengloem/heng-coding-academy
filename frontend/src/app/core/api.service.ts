import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  AdminStats,
  Course,
  CourseInput,
  Enrollment,
  EnrollmentInput,
  EnrollmentStatus,
  Paginated,
} from './models';

/** Thin typed wrapper around the REST API. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // ── Public ──────────────────────────────────────────────
  createEnrollment(input: EnrollmentInput) {
    return this.http.post<Enrollment>('/api/enrollments', input);
  }

  // ── Admin: courses ──────────────────────────────────────
  createCourse(input: CourseInput) {
    return this.http.post<Course>('/api/admin/courses', input);
  }

  updateCourse(id: number, input: Partial<CourseInput>) {
    return this.http.put<Course>(`/api/admin/courses/${id}`, input);
  }

  deleteCourse(id: number) {
    return this.http.delete<void>(`/api/admin/courses/${id}`);
  }

  // ── Admin: enrollments ──────────────────────────────────
  updateEnrollmentStatus(id: number, status: EnrollmentStatus) {
    return this.http.patch<Enrollment>(`/api/admin/enrollments/${id}`, { status });
  }

  deleteEnrollment(id: number) {
    return this.http.delete<void>(`/api/admin/enrollments/${id}`);
  }

  static enrollmentQuery(opts: { status?: string; q?: string; page?: number }): HttpParams {
    let params = new HttpParams();
    if (opts.status) params = params.set('status', opts.status);
    if (opts.q) params = params.set('q', opts.q);
    if (opts.page) params = params.set('page', opts.page);
    return params;
  }
}

export type { AdminStats, Paginated };
