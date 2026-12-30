import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../../core/models';
import { CourseCard } from '../../shared/course-card';

interface FloatingLeaf {
  size: number;
  left: number;
  duration: number;
  delay: number;
  hue: number;
  path: string;
}

const LEAF_PATHS = [
  'M50 5 C65 5 90 25 90 50 C90 75 65 95 50 95 C35 95 10 75 10 50 C10 25 35 5 50 5Z',
  'M50 5 Q80 30 50 95 Q20 30 50 5Z',
  'M50 10 C70 10 85 35 80 60 C75 80 60 92 50 92 C40 92 25 80 20 60 C15 35 30 10 50 10Z',
];

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CourseCard],
  templateUrl: './home.html',
})
export class Home {
  protected readonly courses = httpResource<Course[]>(() => '/api/courses', { defaultValue: [] });

  protected readonly leaves: FloatingLeaf[] = Array.from({ length: 18 }, (_, i) => ({
    size: 18 + Math.random() * 28,
    left: Math.random() * 100,
    duration: 14 + Math.random() * 20,
    delay: Math.random() * 18,
    hue: 130 + Math.random() * 30,
    path: LEAF_PATHS[i % LEAF_PATHS.length],
  }));

  protected readonly features = [
    {
      title: 'Khmer-Language Instruction',
      desc: 'All courses taught in Khmer with English technical terms — no language barrier to learning code.',
      icon: 'clock',
    },
    {
      title: 'Expert Local Mentors',
      desc: 'Learn from working Cambodian engineers with 5–15 years of real industry experience.',
      icon: 'person',
    },
    {
      title: 'Project-Based Learning',
      desc: 'Build real portfolio projects with every course — graduate with work to show, not just a certificate.',
      icon: 'check',
    },
    {
      title: 'Job Placement Support',
      desc: 'Career coaching, resume review, and direct connections to hiring partners in Phnom Penh tech companies.',
      icon: 'star',
    },
  ];

  protected readonly testimonials = [
    {
      text: 'Heng Academy changed my life. Within 3 months of graduating the Web Dev course, I got a job at a Phnom Penh startup. The Khmer instruction made complex concepts so easy to understand.',
      name: 'Sophea Keo',
      role: 'Front-End Developer @ TechBridge PP',
      avatar: 'សុ',
    },
    {
      text: 'The SQL course was exactly what I needed for my work in banking. The instructor explained MS SQL Server in a way no YouTube tutorial ever could. Very practical, very clear.',
      name: 'Rathana Pich',
      role: 'Database Analyst @ ABA Bank',
      avatar: 'រ',
    },
    {
      text: 'I joined the Full-Stack Bootcamp with zero experience. 6 months later I built and launched my own app. The mentors were patient and always available. Worth every riel!',
      name: 'Bopha Chan',
      role: 'Full-Stack Dev & Startup Founder',
      avatar: 'ប',
    },
  ];
}
