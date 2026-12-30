import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { AuthService } from '../../core/auth.service';
import { Course, EnrollmentType } from '../../core/models';

@Component({
  selector: 'app-enroll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="section-inner">
        <span class="section-tag">{{ isTrial() ? '🌿 First class is free' : '✉️ Get in touch' }}</span>
        <h1 class="page-title">{{ isTrial() ? 'រៀនសរសេរកូដថ្ងៃនេះ · Free Trial' : 'ទំនាក់ទំនង · Contact Us' }}</h1>
        <p class="page-sub">
          {{ isTrial()
            ? 'Book a free trial class — no experience needed. Our team will contact you within one working day.'
            : 'Questions about courses, schedules or fees? Send us a message and we will get back to you.' }}
        </p>
      </div>
    </section>

    <section class="section">
      <div class="section-inner narrow">
        @if (submitted()) {
          <div class="card success-card" role="status">
            <h2 class="section-title small">អរគុណ! Thank you 🌿</h2>
            <p>We received your {{ isTrial() ? 'trial request' : 'message' }} and will contact you at
              <strong>{{ submittedEmail() }}</strong> soon.</p>
            <div class="row mt-2">
              <a routerLink="/courses" class="btn-primary">Browse courses</a>
              @if (!auth.isLoggedIn()) {
                <a routerLink="/register" class="btn-secondary">Create an account to track requests</a>
              } @else {
                <a routerLink="/account" class="btn-secondary">View my requests</a>
              }
            </div>
          </div>
        } @else {
          <form class="card form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            @if (error()) {
              <p class="alert alert-error" role="alert">{{ error() }}</p>
            }

            <label class="field">
              <span>Full name *</span>
              <input class="input" formControlName="fullName" autocomplete="name" />
              @if (showError('fullName')) { <small class="field-error">Please enter your name.</small> }
            </label>

            <div class="field-row">
              <label class="field">
                <span>Email *</span>
                <input class="input" type="email" formControlName="email" autocomplete="email" />
                @if (showError('email')) { <small class="field-error">Please enter a valid email.</small> }
              </label>
              <label class="field">
                <span>Phone</span>
                <input class="input" type="tel" formControlName="phone" autocomplete="tel" placeholder="+855 …" />
              </label>
            </div>

            <label class="field">
              <span>Course {{ isTrial() ? '*' : '(optional)' }}</span>
              <select class="input" formControlName="courseId">
                <option [ngValue]="null">{{ isTrial() ? 'Select a course…' : 'General enquiry' }}</option>
                @for (c of courses.value(); track c.id) {
                  <option [ngValue]="c.id">{{ c.title }}</option>
                }
              </select>
              @if (showError('courseId')) { <small class="field-error">Please choose a course.</small> }
            </label>

            <label class="field">
              <span>Message {{ isTrial() ? '(optional)' : '*' }}</span>
              <textarea class="input" rows="4" formControlName="message"
                [placeholder]="isTrial() ? 'Preferred schedule, prior experience…' : 'How can we help?'"></textarea>
              @if (showError('message')) { <small class="field-error">Please write a short message.</small> }
            </label>

            <button class="btn-primary" type="submit" [disabled]="submitting()">
              {{ submitting() ? 'Sending…' : isTrial() ? '🌿 Book my free trial' : 'Send message' }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
})
export class Enroll {
  /** From route `data`. */
  readonly type = input<EnrollmentType>('TRIAL');
  /** From `?course=slug` query param. */
  readonly course = input<string>();

  protected readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly courses = httpResource<Course[]>(() => '/api/courses', { defaultValue: [] });
  protected readonly isTrial = computed(() => this.type() === 'TRIAL');
  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly submittedEmail = signal('');
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.maxLength(40)],
    courseId: this.fb.control<number | null>(null),
    message: ['', Validators.maxLength(2000)],
  });

  constructor() {
    // Prefill from the logged-in user.
    effect(() => {
      const user = this.auth.user();
      if (user && !this.form.dirty) {
        this.form.patchValue({ fullName: user.name, email: user.email });
      }
    });

    // Required-field rules differ between trial and contact.
    effect(() => {
      const { courseId, message } = this.form.controls;
      if (this.isTrial()) {
        courseId.setValidators(Validators.required);
        message.setValidators(Validators.maxLength(2000));
      } else {
        courseId.clearValidators();
        message.setValidators([Validators.required, Validators.maxLength(2000)]);
      }
      courseId.updateValueAndValidity();
      message.updateValueAndValidity();
    });

    // Preselect course from ?course=slug once courses are loaded.
    effect(() => {
      const slug = this.course();
      const match = this.courses.value().find((c) => c.slug === slug);
      if (match) this.form.controls.courseId.setValue(match.id);
    });
  }

  protected showError(name: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set(null);
    this.api
      .createEnrollment({
        type: this.type(),
        fullName: v.fullName.trim(),
        email: v.email.trim(),
        phone: v.phone.trim() || undefined,
        message: v.message.trim() || undefined,
        courseId: v.courseId,
      })
      .subscribe({
        next: () => {
          this.submittedEmail.set(v.email);
          this.submitted.set(true);
          this.submitting.set(false);
        },
        error: (err) => {
          this.error.set(apiErrorMessage(err));
          this.submitting.set(false);
        },
      });
  }
}
