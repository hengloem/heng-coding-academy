import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { LeafLogo } from '../shared/leaf-logo';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, LeafLogo],
  template: `
    <header role="banner">
      <nav aria-label="Main navigation">
        <a class="nav-logo" routerLink="/">
          <app-leaf-logo />
          <div>
            <div class="nav-logo-text">Heng Coding</div>
            <div class="nav-logo-sub">Academy</div>
          </div>
        </a>

        <button
          type="button"
          class="nav-toggle"
          [attr.aria-expanded]="menuOpen()"
          aria-controls="primary-menu"
          (click)="menuOpen.set(!menuOpen())">
          <span class="sr-only">Toggle menu</span>
          <span class="nav-toggle-bar"></span>
        </button>

        <div class="nav-menu" id="primary-menu" [class.open]="menuOpen()">
          <ul class="nav-links" role="list">
            <li><a routerLink="/courses" routerLinkActive="active">Courses</a></li>
            <li><a routerLink="/" fragment="why">Why Us</a></li>
            <li><a routerLink="/" fragment="testimonials">Students</a></li>
            <li><a routerLink="/contact" routerLinkActive="active">Contact</a></li>
            @if (auth.isAdmin()) {
              <li><a routerLink="/admin" routerLinkActive="active">Admin</a></li>
            }
            @if (auth.isLoggedIn()) {
              <li><a routerLink="/account" routerLinkActive="active">My Account</a></li>
              <li><button type="button" class="nav-link-btn" (click)="auth.logout()">Log out</button></li>
            } @else {
              <li><a routerLink="/login" routerLinkActive="active">Log in</a></li>
            }
          </ul>
          <a routerLink="/enroll" class="nav-cta">Enroll Now</a>
        </div>
      </nav>
    </header>
  `,
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly menuOpen = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }
}
