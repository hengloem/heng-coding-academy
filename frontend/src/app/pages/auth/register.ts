import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="section auth-section khmer-pattern">
      <form class="card form auth-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h1 class="section-title small">បង្កើតគណនី · Create account</h1>
        <p class="muted">Join Heng Coding Academy and track your course requests.</p>

        @if (error()) {
          <p class="alert alert-error" role="alert">{{ error() }}</p>
        }

        <label class="field">
          <span>Full name</span>
          <input class="input" formControlName="name" autocomplete="name" />
        </label>
        <label class="field">
          <span>Email</span>
          <input class="input" type="email" formControlName="email" autocomplete="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <small class="field-error">Please enter a valid email.</small>
          }
        </label>
        <label class="field">
          <span>Password</span>
          <input class="input" type="password" formControlName="password" autocomplete="new-password" />
          <small class="muted">At least 8 characters.</small>
        </label>

        <button class="btn-primary" type="submit" [disabled]="loading()">
          {{ loading() ? 'Creating account…' : 'Create account' }}
        </button>
        <p class="muted center">Already have an account? <a routerLink="/login" [queryParams]="{ returnUrl: returnUrl() }">Log in</a></p>
      </form>
    </section>
  `,
})
export class Register {
  readonly returnUrl = input<string>();

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please fill in all fields (password at least 8 characters).');
      return;
    }
    const { name, email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth.register(name.trim(), email.trim(), password).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl() || '/account'),
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Registration failed.'));
        this.loading.set(false);
      },
    });
  }
}
