import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="section auth-section khmer-pattern">
      <form class="card form auth-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h1 class="section-title small">ចូលគណនី · Log in</h1>
        <p class="muted">Welcome back! Log in to track your enrollments.</p>

        @if (error()) {
          <p class="alert alert-error" role="alert">{{ error() }}</p>
        }

        <label class="field">
          <span>Email</span>
          <input class="input" type="email" formControlName="email" autocomplete="email" />
        </label>
        <label class="field">
          <span>Password</span>
          <input class="input" type="password" formControlName="password" autocomplete="current-password" />
        </label>

        <button class="btn-primary" type="submit" [disabled]="loading()">
          {{ loading() ? 'Logging in…' : 'Log in' }}
        </button>
        <p class="muted center">No account yet? <a routerLink="/register" [queryParams]="{ returnUrl: returnUrl() }">Create one</a></p>
      </form>
    </section>
  `,
})
export class Login {
  readonly returnUrl = input<string>();

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please enter your email and password.');
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(email, password).subscribe({
      next: ({ user }) => {
        const fallback = user.role === 'ADMIN' ? '/admin' : '/account';
        this.router.navigateByUrl(this.returnUrl() || fallback);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Login failed.'));
        this.loading.set(false);
      },
    });
  }
}
