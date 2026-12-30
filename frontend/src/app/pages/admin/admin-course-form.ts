import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { apiErrorMessage } from '../../core/auth.interceptor';
import { Course, CourseInput, CourseTheme } from '../../core/models';

@Component({
  selector: 'app-admin-course-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a routerLink="/admin/courses" class="back-link dark">← Courses</a>
    <h1 class="section-title small">{{ isNew() ? 'New course' : 'Edit course' }}</h1>

    @if (error()) {
      <p class="alert alert-error" role="alert">{{ error() }}</p>
    }

    <form class="card form" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="field-row">
        <label class="field">
          <span>Title *</span>
          <input class="input" formControlName="title" (blur)="autoSlug()" />
        </label>
        <label class="field">
          <span>Khmer title</span>
          <input class="input" formControlName="titleKm" />
        </label>
      </div>

      <div class="field-row">
        <label class="field">
          <span>Slug * <small class="muted">(URL: /courses/…)</small></span>
          <input class="input" formControlName="slug" />
          @if (form.controls.slug.touched && form.controls.slug.invalid) {
            <small class="field-error">Lowercase letters, numbers and dashes only.</small>
          }
        </label>
        <label class="field">
          <span>Level *</span>
          <input class="input" formControlName="level" list="levels" />
          <datalist id="levels">
            <option value="Beginner"></option><option value="Intermediate"></option>
            <option value="Advanced"></option><option value="All Levels"></option>
            <option value="Beginner–Pro"></option><option value="Bootcamp"></option>
          </datalist>
        </label>
      </div>

      <label class="field">
        <span>Summary * <small class="muted">(shown on cards)</small></span>
        <textarea class="input" rows="2" formControlName="summary"></textarea>
      </label>

      <label class="field">
        <span>Description *</span>
        <textarea class="input" rows="5" formControlName="description"></textarea>
      </label>

      <label class="field">
        <span>Syllabus <small class="muted">(one topic per line)</small></span>
        <textarea class="input" rows="6" formControlName="syllabus"></textarea>
      </label>

      <div class="field-row four">
        <label class="field"><span>Weeks *</span><input class="input" type="number" min="1" formControlName="durationWeeks" /></label>
        <label class="field"><span>Lessons *</span><input class="input" type="number" min="1" formControlName="lessons" /></label>
        <label class="field"><span>Price (USD)</span><input class="input" type="number" min="0" formControlName="priceUsd" /></label>
        <label class="field"><span>Sort order</span><input class="input" type="number" formControlName="sortOrder" /></label>
      </div>

      <div class="field-row">
        <label class="field">
          <span>Highlight *</span>
          <input class="input" formControlName="highlight" placeholder="e.g. Live Projects" />
        </label>
        <label class="field">
          <span>Card theme</span>
          <select class="input" formControlName="theme">
            @for (t of themes; track t.value) {
              <option [value]="t.value">{{ t.label }}</option>
            }
          </select>
        </label>
      </div>

      <div class="theme-preview course-header" [class]="'bg-' + form.controls.theme.value">
        <span class="course-level">{{ form.controls.level.value || 'Level' }}</span>
      </div>

      <label class="checkbox">
        <input type="checkbox" formControlName="published" /> Published (visible on the website)
      </label>

      <div class="row">
        <button class="btn-primary" type="submit" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save course' }}</button>
        <a routerLink="/admin/courses" class="btn-secondary">Cancel</a>
      </div>
    </form>
  `,
})
export class AdminCourseForm {
  /** `:id` route param — undefined for /admin/courses/new. */
  readonly id = input<string>();

  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  protected readonly isNew = computed(() => !this.id());
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly themes: { value: CourseTheme; label: string }[] = [
    { value: 'web', label: 'Forest (Web)' },
    { value: 'app', label: 'Olive (App)' },
    { value: 'db', label: 'Ocean (Data)' },
    { value: 'ui', label: 'Plum (Design)' },
    { value: 'ai', label: 'Bronze (AI)' },
    { value: 'full', label: 'Jungle (Bootcamp)' },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    titleKm: [''],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    level: ['Beginner', Validators.required],
    summary: ['', [Validators.required, Validators.maxLength(300)]],
    description: ['', Validators.required],
    syllabus: [''],
    durationWeeks: [8, [Validators.required, Validators.min(1)]],
    lessons: [24, [Validators.required, Validators.min(1)]],
    priceUsd: [0, Validators.min(0)],
    sortOrder: [0],
    highlight: ['Live Projects', Validators.required],
    theme: ['web' as CourseTheme],
    published: [true],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.http.get<Course>(`/api/admin/courses/${id}`).subscribe({
        next: (c) =>
          this.form.reset({
            ...c,
            titleKm: c.titleKm ?? '',
            syllabus: c.syllabus.join('\n'),
          }),
        error: (err) => this.error.set(apiErrorMessage(err, 'Course not found.')),
      });
    });
  }

  protected autoSlug(): void {
    const slug = this.form.controls.slug;
    if (slug.value) return;
    slug.setValue(
      this.form.controls.title.value
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    );
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please fix the highlighted fields.');
      return;
    }
    const v = this.form.getRawValue();
    const payload: CourseInput = {
      ...v,
      titleKm: v.titleKm.trim() || null,
      syllabus: v.syllabus
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      durationWeeks: Number(v.durationWeeks),
      lessons: Number(v.lessons),
      priceUsd: Number(v.priceUsd),
      sortOrder: Number(v.sortOrder),
    };

    this.saving.set(true);
    this.error.set(null);
    const id = this.id();
    const req = id ? this.api.updateCourse(Number(id), payload) : this.api.createCourse(payload);
    req.subscribe({
      next: () => this.router.navigateByUrl('/admin/courses'),
      error: (err) => {
        this.error.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
