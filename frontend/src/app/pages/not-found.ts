import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page-hero">
      <div class="section-inner">
        <span class="section-tag">404</span>
        <h1 class="page-title">This leaf has fallen 🍂</h1>
        <p class="page-sub">The page you are looking for doesn't exist or has moved.</p>
        <a routerLink="/" class="btn-primary">Back to home</a>
      </div>
    </section>
  `,
})
export class NotFound {}
