import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-leaf-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg class="leaf-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 4 C10 4 4 10 4 20 C4 28 10 32 18 32 C26 32 32 26 32 18 C32 10 26 4 18 4Z" fill="#2e6b45" />
      <path d="M18 8 C12 8 8 14 8 20 C8 26 12 30 18 30" fill="#3d9e62" opacity="0.6" />
      <path d="M18 32 L18 20 M18 20 L12 14 M18 20 L24 14" stroke="#74c98a" stroke-width="1.4" stroke-linecap="round" />
      <path d="M18 20 L14 25 M18 20 L22 25" stroke="#74c98a" stroke-width="1" stroke-linecap="round" opacity="0.7" />
    </svg>
  `,
  styles: `:host { display: contents; }`,
})
export class LeafLogo {}
