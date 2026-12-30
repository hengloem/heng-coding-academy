import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { Course } from '../../core/models';

@Component({
  selector: 'app-admin-courses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <div class="row space-between">
      <h1 class="section-title small">Courses</h1>
      <a routerLink="/admin/courses/new" class="btn-primary">+ New course</a>
    </div>

    @if (error()) {
      <p class="alert alert-error" role="alert">{{ error() }}</p>
    }

    @if (courses.isLoading() && !courses.hasValue()) {
      <p class="muted">Loading…</p>
    } @else {
      <div class="table-wrap card">
        <table class="table">
          <thead>
            <tr><th>#</th><th>Title</th><th>Level</th><th>Duration</th><th>Price</th><th>Requests</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            @for (c of courses.value(); track c.id) {
              <tr>
                <td>{{ c.sortOrder }}</td>
                <td>
                  <a [routerLink]="['/admin/courses', c.id]"><strong>{{ c.title }}</strong></a><br />
                  <small class="muted">/{{ c.slug }}</small>
                </td>
                <td>{{ c.level }}</td>
                <td>{{ c.durationWeeks }} wks · {{ c.lessons }} lessons</td>
                <td>{{ c.priceUsd | currency: 'USD' : 'symbol' : '1.0-0' }}</td>
                <td>{{ c._count?.enrollments ?? 0 }}</td>
                <td>
                  <button type="button" class="badge as-button" [class]="c.published ? 'badge-enrolled' : 'badge-cancelled'"
                    (click)="togglePublished(c)" [attr.aria-label]="(c.published ? 'Unpublish ' : 'Publish ') + c.title">
                    {{ c.published ? 'Published' : 'Draft' }}
                  </button>
                </td>
                <td class="actions">
                  <a [routerLink]="['/courses', c.slug]" target="_blank" title="View public page">👁</a>
                  <a [routerLink]="['/admin/courses', c.id]" title="Edit">✏️</a>
                  <button type="button" class="icon-btn" title="Delete" (click)="remove(c)">🗑</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="muted center">No courses yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class AdminCourses {
  private readonly api = inject(ApiService);
  protected readonly courses = httpResource<Course[]>(() => '/api/admin/courses', { defaultValue: [] });
  protected readonly error = signal<string | null>(null);

  protected togglePublished(c: Course): void {
    this.api.updateCourse(c.id, { published: !c.published }).subscribe({
      next: () => this.courses.reload(),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected remove(c: Course): void {
    if (!confirm(`Delete "${c.title}"? Existing enrollment requests will be kept without a course.`)) return;
    this.api.deleteCourse(c.id).subscribe({
      next: () => this.courses.reload(),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }
}
