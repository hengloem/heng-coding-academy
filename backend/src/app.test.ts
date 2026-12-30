import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';
import { prisma } from './db.js';

const app = createApp();

describe('Heng Coding Academy API', () => {
  const testEmail = `student-${Date.now()}@example.com`;
  let studentToken = '';
  let adminToken = '';
  let createdCourseId = 0;
  let createdEnrollmentId = 0;

  beforeAll(async () => {
    // Ensure admin exists from seed
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@hengcoding.edu.kh').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
    const login = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: adminPassword,
    });
    expect(login.status).toBe(200);
    adminToken = login.body.token;
  });

  afterAll(async () => {
    if (createdEnrollmentId) {
      await prisma.enrollment.deleteMany({ where: { id: createdEnrollmentId } });
    }
    if (createdCourseId) {
      await prisma.course.deleteMany({ where: { id: createdCourseId } });
    }
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  it('returns health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('lists published courses with parsed syllabus arrays', async () => {
    const res = await request(app).get('/api/courses');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(6);
    expect(Array.isArray(res.body[0].syllabus)).toBe(true);
  });

  it('fetches a single course by slug', async () => {
    const res = await request(app).get('/api/courses/web-development');
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Web Development');
  });

  it('registers a student, fetches /me, and submits a trial enrollment', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Test Student',
      email: testEmail,
      password: 'Password123!',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.role).toBe('STUDENT');
    studentToken = reg.body.token;

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(testEmail);

    const coursesRes = await request(app).get('/api/courses');
    const firstCourseId = coursesRes.body[0].id;

    const enroll = await request(app)
      .post('/api/enrollments')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        type: 'TRIAL',
        fullName: 'Test Student',
        email: testEmail,
        phone: '+855 12 999 888',
        courseId: firstCourseId,
      });
    expect(enroll.status).toBe(201);
    expect(enroll.body.status).toBe('NEW');
    createdEnrollmentId = enroll.body.id;

    const mine = await request(app)
      .get('/api/enrollments/mine')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(mine.status).toBe(200);
    expect(mine.body.some((e: { id: number }) => e.id === createdEnrollmentId)).toBe(true);
  });

  it('blocks non-admin users from admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('allows admin to view stats, CRUD courses, and update enrollment status', async () => {
    const stats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(stats.status).toBe(200);
    expect(stats.body.courses).toBeGreaterThanOrEqual(6);

    const slug = `test-course-${Date.now()}`;
    const createCourse = await request(app)
      .post('/api/admin/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug,
        title: 'Test Course',
        level: 'Beginner',
        summary: 'Short test summary',
        description: 'Longer test description',
        durationWeeks: 4,
        lessons: 12,
        highlight: 'Hands-on',
        theme: 'web',
        priceUsd: 99,
        syllabus: ['Module 1', 'Module 2'],
        published: true,
        sortOrder: 99,
      });
    expect(createCourse.status).toBe(201);
    createdCourseId = createCourse.body.id;

    const updateStatus = await request(app)
      .patch(`/api/admin/enrollments/${createdEnrollmentId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONTACTED' });
    expect(updateStatus.status).toBe(200);
    expect(updateStatus.body.status).toBe('CONTACTED');

    const delCourse = await request(app)
      .delete(`/api/admin/courses/${createdCourseId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delCourse.status).toBe(204);
    createdCourseId = 0;
  });
});
