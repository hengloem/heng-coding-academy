import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../core/models';
import { CourseIcon } from './course-icon';

@Component({
  selector: 'app-course-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CourseIcon],
  template: `
    @let c = course();
    <a class="course-card" [routerLink]="['/courses', c.slug]" [attr.aria-label]="c.title + ' course details'">
      <div class="course-header" [class]="'bg-' + c.theme">
        <app-course-icon [theme]="c.theme" />
        <span class="course-level">{{ c.level }}</span>
      </div>
      <div class="course-body">
        <h3 class="course-title">{{ c.title }}</h3>
        <p class="course-desc">{{ c.summary }}</p>
        <div class="course-meta">
          <span>🕐 {{ c.durationWeeks }} Weeks</span>
          <span>📖 {{ c.lessons }} Lessons</span>
          <span>🌿 {{ c.highlight }}</span>
        </div>
      </div>
    </a>
  `,
})
export class CourseCard {
  readonly course = input.required<Course>();
}
