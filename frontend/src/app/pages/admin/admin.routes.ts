import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./admin-dashboard').then((m) => m.AdminDashboard),
        title: 'Admin · Dashboard',
      },
      {
        path: 'courses',
        loadComponent: () => import('./admin-courses').then((m) => m.AdminCourses),
        title: 'Admin · Courses',
      },
      {
        path: 'courses/new',
        loadComponent: () => import('./admin-course-form').then((m) => m.AdminCourseForm),
        title: 'Admin · New course',
      },
      {
        path: 'courses/:id',
        loadComponent: () => import('./admin-course-form').then((m) => m.AdminCourseForm),
        title: 'Admin · Edit course',
      },
      {
        path: 'enrollments',
        loadComponent: () => import('./admin-enrollments').then((m) => m.AdminEnrollments),
        title: 'Admin · Enrollments',
      },
    ],
  },
];
