import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminStats } from '../../core/models';

@Component({
  selector: 'app-admin-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe],
  template: `
    <h1 class="section-title small">Dashboard</h1>

    @if (stats.isLoading()) {
      <p class="muted">Loading…</p>
    } @else if (stats.error()) {
      <p class="alert alert-error">Could not load statistics.</p>
    } @else if (stats.value(); as s) {
      <div class="stat-cards">
        <a class="stat-card" routerLink="/admin/enrollments" [queryParams]="{ status: 'NEW' }">
          <span class="stat-card-num">{{ s.newEnrollments }}</span><span>New requests</span>
        </a>
        <a class="stat-card" routerLink="/admin/enrollments">
          <span class="stat-card-num">{{ s.enrollments }}</span><span>Total requests</span>
        </a>
        <a class="stat-card" routerLink="/admin/courses">
          <span class="stat-card-num">{{ s.publishedCourses }}/{{ s.courses }}</span><span>Published courses</span>
        </a>
        <div class="stat-card">
          <span class="stat-card-num">{{ s.students }}</span><span>Student accounts</span>
        </div>
      </div>

      <div class="status-bars card mt-2">
        <h2 class="card-title">Pipeline</h2>
        @for (st of statuses; track st) {
          <div class="status-bar">
            <span class="badge" [class]="'badge-' + st.toLowerCase()">{{ st }}</span>
            <div class="bar"><div class="bar-fill" [style.width.%]="pct(s.byStatus[st], s.enrollments)"></div></div>
            <strong>{{ s.byStatus[st] }}</strong>
          </div>
        }
      </div>

      <div class="card mt-2">
        <div class="row space-between">
          <h2 class="card-title">Latest requests</h2>
          <a routerLink="/admin/enrollments">View all →</a>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Date</th><th>Name</th><th>Type</th><th>Course</th><th>Status</th></tr></thead>
            <tbody>
              @for (e of s.recent; track e.id) {
                <tr>
                  <td>{{ e.createdAt | date: 'short' }}</td>
                  <td>{{ e.fullName }}<br /><small class="muted">{{ e.email }}</small></td>
                  <td>{{ e.type }}</td>
                  <td>{{ e.course?.title ?? '—' }}</td>
                  <td><span class="badge" [class]="'badge-' + e.status.toLowerCase()">{{ e.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="muted center">No requests yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class AdminDashboard {
  protected readonly stats = httpResource<AdminStats>(() => '/api/admin/stats');
  protected readonly statuses = ['NEW', 'CONTACTED', 'ENROLLED', 'CANCELLED'] as const;

  protected pct(n: number, total: number): number {
    return total ? Math.round((n / total) * 100) : 0;
  }
}
