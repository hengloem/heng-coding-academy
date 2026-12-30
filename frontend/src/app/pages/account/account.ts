import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Enrollment } from '../../core/models';

@Component({
  selector: 'app-account',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page-hero">
      <div class="section-inner">
        <span class="section-tag">👋 My Account</span>
        <h1 class="page-title">សួស្តី, {{ auth.user()?.name }}</h1>
        <p class="page-sub">{{ auth.user()?.email }} · Member since {{ auth.user()?.createdAt | date: 'mediumDate' }}</p>
      </div>
    </section>

    <section class="section">
      <div class="section-inner">
        <div class="row space-between">
          <h2 class="section-title small">My requests</h2>
          <a routerLink="/enroll" class="btn-primary">+ Book a free trial</a>
        </div>

        @if (enrollments.isLoading()) {
          <p class="muted">Loading…</p>
        } @else if (enrollments.error()) {
          <p class="alert alert-error">Could not load your requests.</p>
        } @else {
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Course</th><th>Status</th></tr>
              </thead>
              <tbody>
                @for (e of enrollments.value(); track e.id) {
                  <tr>
                    <td>{{ e.createdAt | date: 'mediumDate' }}</td>
                    <td>{{ e.type === 'TRIAL' ? 'Free trial' : 'Enquiry' }}</td>
                    <td>
                      @if (e.course) {
                        <a [routerLink]="['/courses', e.course.slug]">{{ e.course.title }}</a>
                      } @else { — }
                    </td>
                    <td><span class="badge" [class]="'badge-' + e.status.toLowerCase()">{{ e.status }}</span></td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="muted center">No requests yet — book your first free class!</td></tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </section>
  `,
})
export class Account {
  protected readonly auth = inject(AuthService);
  protected readonly enrollments = httpResource<Enrollment[]>(() => '/api/enrollments/mine', {
    defaultValue: [],
  });
}
