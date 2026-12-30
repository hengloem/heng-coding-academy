import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';

const SITE = 'Heng Coding Academy';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: `${SITE} | វិទ្យាស្ថានសរសេរកូដ ហេង — Phnom Penh`,
  },
  {
    path: 'courses',
    loadComponent: () => import('./pages/courses/course-list').then((m) => m.CourseList),
    title: `Courses | ${SITE}`,
  },
  {
    path: 'courses/:slug',
    loadComponent: () => import('./pages/courses/course-detail').then((m) => m.CourseDetail),
  },
  {
    path: 'enroll',
    loadComponent: () => import('./pages/enroll/enroll').then((m) => m.Enroll),
    title: `Free Trial Enrollment | ${SITE}`,
    data: { type: 'TRIAL' },
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/enroll/enroll').then((m) => m.Enroll),
    title: `Contact Us | ${SITE}`,
    data: { type: 'CONTACT' },
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login').then((m) => m.Login),
    title: `Log in | ${SITE}`,
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/register').then((m) => m.Register),
    title: `Create account | ${SITE}`,
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
    title: `My Account | ${SITE}`,
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./pages/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
    title: `Page not found | ${SITE}`,
  },
];
