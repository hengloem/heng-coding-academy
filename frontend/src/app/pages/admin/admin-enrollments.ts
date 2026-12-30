import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, linkedSignal, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { Enrollment, EnrollmentStatus, Paginated } from '../../core/models';

@Component({
  selector: 'app-admin-enrollments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <h1 class="section-title small">Enrollment requests</h1>

    <div class="toolbar">
      <input class="input" type="search" placeholder="Search name, email, phone…" aria-label="Search enrollments"
        [value]="query()" (change)="setQuery($any($event.target).value)" />
      <div class="chip-group" role="group" aria-label="Filter by status">
        @for (s of filters; track s) {
          <button type="button" class="chip" [class.active]="statusFilter() === s" (click)="setStatus(s)">{{ s || 'All' }}</button>
        }
      </div>
    </div>

    @if (error()) {
      <p class="alert alert-error" role="alert">{{ error() }}</p>
    }

    <div class="table-wrap card">
      <table class="table">
        <thead>
          <tr><th>Date</th><th>Contact</th><th>Type</th><th>Course</th><th>Message</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          @for (e of list.value()?.items ?? []; track e.id) {
            <tr>
              <td>{{ e.createdAt | date: 'short' }}</td>
              <td>
                <strong>{{ e.fullName }}</strong>
                @if (e.userId) { <span title="Has student account">👤</span> }<br />
                <a [href]="'mailto:' + e.email">{{ e.email }}</a>
                @if (e.phone) { <br /><a [href]="'tel:' + e.phone">{{ e.phone }}</a> }
              </td>
              <td>{{ e.type === 'TRIAL' ? 'Trial' : 'Contact' }}</td>
              <td>{{ e.course?.title ?? '—' }}</td>
              <td class="msg">{{ e.message ?? '' }}</td>
              <td>
                <select class="input input-sm" [value]="e.status" (change)="updateStatus(e, $any($event.target).value)"
                  [attr.aria-label]="'Status for ' + e.fullName">
                  @for (s of statuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </td>
              <td><button type="button" class="icon-btn" title="Delete" (click)="remove(e)">🗑</button></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted center">{{ list.isLoading() ? 'Loading…' : 'No requests found.' }}</td></tr>
          }
        </tbody>
      </table>
    </div>

    @if (list.value(); as res) {
      @if (res.total > res.pageSize) {
        <div class="pager">
          <button type="button" class="btn-secondary" [disabled]="page() <= 1" (click)="page.set(page() - 1)">← Prev</button>
          <span>Page {{ res.page }} of {{ totalPages(res) }} · {{ res.total }} total</span>
          <button type="button" class="btn-secondary" [disabled]="page() >= totalPages(res)" (click)="page.set(page() + 1)">Next →</button>
        </div>
      }
    }
  `,
})
export class AdminEnrollments {
  /** Optional `?status=` query param (e.g. from dashboard links). */
  readonly status = input<string>('');

  private readonly api = inject(ApiService);
  protected readonly statuses: EnrollmentStatus[] = ['NEW', 'CONTACTED', 'ENROLLED', 'CANCELLED'];
  protected readonly filters = ['', ...this.statuses];

  protected readonly statusFilter = linkedSignal(() => this.status() ?? '');
  protected readonly query = signal('');
  protected readonly page = signal(1);
  protected readonly error = signal<string | null>(null);

  protected readonly list = httpResource<Paginated<Enrollment>>(() => ({
    url: '/api/admin/enrollments',
    params: ApiService.enrollmentQuery({ status: this.statusFilter(), q: this.query(), page: this.page() }),
  }));

  protected setStatus(s: string): void {
    this.statusFilter.set(s);
    this.page.set(1);
  }

  protected setQuery(q: string): void {
    this.query.set(q.trim());
    this.page.set(1);
  }

  protected totalPages(res: Paginated<Enrollment>): number {
    return Math.max(1, Math.ceil(res.total / res.pageSize));
  }

  protected updateStatus(e: Enrollment, status: EnrollmentStatus): void {
    this.api.updateEnrollmentStatus(e.id, status).subscribe({
      next: () => this.list.reload(),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected remove(e: Enrollment): void {
    if (!confirm(`Delete request from ${e.fullName}?`)) return;
    this.api.deleteEnrollment(e.id).subscribe({
      next: () => this.list.reload(),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }
}
