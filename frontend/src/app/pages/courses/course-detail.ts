import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Course } from '../../core/models';
import { CourseIcon } from '../../shared/course-icon';

@Component({
  selector: 'app-course-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe, CourseIcon],
  template: `
    @if (course.isLoading()) {
      <section class="page-hero"><div class="section-inner"><p class="page-sub">Loading…</p></div></section>
    } @else if (course.error()) {
      <section class="page-hero">
        <div class="section-inner">
          <span class="section-tag">Not found</span>
          <h1 class="page-title">Course not found</h1>
          <p class="page-sub">This course may have been removed or renamed.</p>
          <a routerLink="/courses" class="btn-primary">Browse courses</a>
        </div>
      </section>
    } @else if (course.value(); as c) {
      <section class="page-hero course-hero" [class]="'bg-' + c.theme">
        <app-course-icon [theme]="c.theme" />
        <div class="section-inner">
          <a routerLink="/courses" class="back-link">← All courses</a>
          <span class="course-level">{{ c.level }}</span>
          <h1 class="page-title">{{ c.title }}</h1>
          @if (c.titleKm) {
            <p class="page-title-km">{{ c.titleKm }}</p>
          }
          <p class="page-sub">{{ c.summary }}</p>
        </div>
      </section>

      <section class="section">
        <div class="section-inner detail-grid">
          <article>
            <h2 class="section-title small">About this course</h2>
            <p class="prose">{{ c.description }}</p>

            @if (c.syllabus.length) {
              <h2 class="section-title small mt-2">What you'll learn</h2>
              <ol class="syllabus">
                @for (item of c.syllabus; track $index) {
                  <li>{{ item }}</li>
                }
              </ol>
            }
          </article>

          <aside class="card sticky" aria-label="Course summary">
            <p class="price">
              @if (c.priceUsd > 0) {
                {{ c.priceUsd | currency: 'USD' : 'symbol' : '1.0-0' }}
              } @else {
                Free
              }
            </p>
            <ul class="facts" role="list">
              <li><span>🕐 Duration</span><strong>{{ c.durationWeeks }} weeks</strong></li>
              <li><span>📖 Lessons</span><strong>{{ c.lessons }}</strong></li>
              <li><span>🎯 Level</span><strong>{{ c.level }}</strong></li>
              <li><span>🌿 Includes</span><strong>{{ c.highlight }}</strong></li>
              <li><span>🗣 Language</span><strong>Khmer + English</strong></li>
            </ul>
            <a class="btn-primary block" routerLink="/enroll" [queryParams]="{ course: c.slug }">Book a free trial class</a>
            <a class="btn-secondary block mt-1" routerLink="/contact" [queryParams]="{ course: c.slug }">Ask a question</a>
          </aside>
        </div>
      </section>
    }
  `,
})
export class CourseDetail {
  /** Bound from the `:slug` route param via withComponentInputBinding(). */
  readonly slug = input.required<string>();

  protected readonly course = httpResource<Course>(() => `/api/courses/${encodeURIComponent(this.slug())}`);

  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor() {
    effect(() => {
      const c = this.course.value();
      if (!c) return;
      this.title.setTitle(`${c.title} Course | Heng Coding Academy`);
      this.meta.updateTag({ name: 'description', content: c.summary });
      this.meta.updateTag({ property: 'og:title', content: `${c.title} | Heng Coding Academy` });
      this.meta.updateTag({ property: 'og:description', content: c.summary });
    });
  }
}
