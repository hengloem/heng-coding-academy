import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CourseTheme } from '../core/models';

/** Decorative per-theme line icon used in course card headers. */
@Component({
  selector: 'app-course-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'course-icon-bg', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 100 100" fill="none" stroke="white">
      @switch (theme()) {
        @case ('web') {
          <circle cx="50" cy="50" r="40" stroke-width="3" />
          <ellipse cx="50" cy="50" rx="20" ry="40" stroke-width="2" />
          <line x1="10" y1="50" x2="90" y2="50" stroke-width="2" />
        }
        @case ('app') {
          <rect x="30" y="10" width="40" height="80" rx="8" stroke-width="3" />
          <line x1="42" y1="18" x2="58" y2="18" stroke-width="2" stroke-linecap="round" />
          <circle cx="50" cy="80" r="4" stroke-width="2" />
        }
        @case ('db') {
          <ellipse cx="50" cy="30" rx="35" ry="12" stroke-width="3" />
          <path d="M15 30 L15 70 Q15 82 50 82 Q85 82 85 70 L85 30" stroke-width="3" />
          <path d="M15 50 Q15 62 50 62 Q85 62 85 50" stroke-width="2" />
        }
        @case ('ui') {
          <rect x="15" y="25" width="70" height="50" rx="6" stroke-width="3" />
          <rect x="25" y="35" width="20" height="20" rx="3" stroke-width="2" />
          <line x1="55" y1="42" x2="75" y2="42" stroke-width="2" />
          <line x1="55" y1="52" x2="68" y2="52" stroke-width="2" />
        }
        @case ('ai') {
          <circle cx="50" cy="50" r="15" stroke-width="3" />
          <circle cx="50" cy="15" r="6" stroke-width="2" />
          <circle cx="50" cy="85" r="6" stroke-width="2" />
          <circle cx="15" cy="50" r="6" stroke-width="2" />
          <circle cx="85" cy="50" r="6" stroke-width="2" />
          <path d="M50 35V21M50 65V79M35 50H21M65 50H79" stroke-width="2" />
        }
        @default {
          <path d="M20 65 L35 50 L50 60 L65 40 L80 55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <rect x="15" y="20" width="70" height="60" rx="5" stroke-width="3" />
        }
      }
    </svg>
  `,
})
export class CourseIcon {
  readonly theme = input.required<CourseTheme>();
}
