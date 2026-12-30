import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Course } from '../../core/models';
import { CourseCard } from '../../shared/course-card';

@Component({
  selector: 'app-course-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CourseCard],
  template: `
    <section class="page-hero">
      <div class="section-inner">
        <span class="section-tag">📚 Our Programs</span>
        <h1 class="page-title">វគ្គសិក្សា · All Courses</h1>
        <p class="page-sub">Structured, Khmer-friendly courses taught by industry practitioners.</p>
      </div>
    </section>

    <section class="section khmer-pattern">
      <div class="section-inner">
        <div class="toolbar">
          <input
            class="input"
            type="search"
            placeholder="Search courses…"
            aria-label="Search courses"
            [value]="query()"
            (input)="query.set($any($event.target).value)" />
          <div class="chip-group" role="group" aria-label="Filter by level">
            @for (lvl of levels(); track lvl) {
              <button type="button" class="chip" [class.active]="level() === lvl" (click)="level.set(lvl)">
                {{ lvl }}
              </button>
            }
          </div>
        </div>

        @if (courses.isLoading()) {
          <p class="muted">Loading courses…</p>
        } @else if (courses.error()) {
          <p class="alert alert-error">Courses are unavailable right now. Please try again later.</p>
        } @else {
          <div class="courses-grid">
            @for (course of filtered(); track course.id) {
              <app-course-card [course]="course" />
            } @empty {
              <p class="muted">No courses match your search.</p>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class CourseList {
  protected readonly courses = httpResource<Course[]>(() => '/api/courses', { defaultValue: [] });
  protected readonly query = signal('');
  protected readonly level = signal('All');

  protected readonly levels = computed(() => [
    'All',
    ...new Set(this.courses.value().map((c) => c.level)),
  ]);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const lvl = this.level();
    return this.courses
      .value()
      .filter((c) => lvl === 'All' || c.level === lvl)
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          (c.titleKm ?? '').includes(q),
      );
  });
}
