import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer id="contact" role="contentinfo">
      <div class="footer-inner">
        <div class="footer-brand">
          <p class="nav-logo-text">Heng Coding Academy</p>
          <p>Empowering Cambodian youth through quality coding education — one leaf, one line of code at a time.</p>
          <address>
            📍 Phnom Penh, Cambodia<br />
            📧 <a href="mailto:hello@hengcoding.edu.kh">hello&#64;hengcoding.edu.kh</a><br />
            📞 <a href="tel:+85512345678">+855 12 345 678</a>
          </address>
        </div>

        <nav class="footer-col" aria-label="Course links">
          <h4>Courses</h4>
          <ul role="list">
            @for (c of courseLinks; track c.slug) {
              <li><a [routerLink]="['/courses', c.slug]">{{ c.label }}</a></li>
            }
          </ul>
        </nav>

        <nav class="footer-col" aria-label="Academy links">
          <h4>Academy</h4>
          <ul role="list">
            <li><a routerLink="/" fragment="why">About Us</a></li>
            <li><a routerLink="/" fragment="testimonials">Student Stories</a></li>
            <li><a routerLink="/enroll">Free Trial</a></li>
            <li><a routerLink="/register">Create Account</a></li>
            <li><a routerLink="/contact">Contact</a></li>
          </ul>
        </nav>
      </div>

      <div class="footer-bottom">
        <span>© {{ year }} Heng Coding Academy. All rights reserved.</span>
        <span class="footer-credit">Built with 🌿 in Cambodia</span>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
  protected readonly courseLinks = [
    { slug: 'web-development', label: 'Web Development' },
    { slug: 'mobile-app-flutter', label: 'Mobile App' },
    { slug: 'sql-database-design', label: 'SQL & Database' },
    { slug: 'ui-ux-design', label: 'UI/UX Design' },
    { slug: 'ai-machine-learning', label: 'AI & ML' },
    { slug: 'full-stack-bootcamp', label: 'Full-Stack Bootcamp' },
  ];
}
