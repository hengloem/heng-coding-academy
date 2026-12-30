import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell">
      <aside class="admin-nav" aria-label="Admin navigation">
        <p class="admin-nav-title">Admin</p>
        <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">📊 Dashboard</a>
        <a routerLink="/admin/courses" routerLinkActive="active">📚 Courses</a>
        <a routerLink="/admin/enrollments" routerLinkActive="active">📝 Enrollments</a>
        <p class="admin-nav-user">Signed in as<br /><strong>{{ auth.user()?.name }}</strong></p>
      </aside>
      <div class="admin-content">
        <router-outlet />
      </div>
    </div>
  `,
})
export class AdminLayout {
  protected readonly auth = inject(AuthService);
}
