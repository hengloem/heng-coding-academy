import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../auth.js';
import { prisma } from '../db.js';
import { parsePositiveInt, serializeCourse } from '../serializers.js';

const router = Router();
router.use(requireAdmin);

const courseSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and dashes only.')
    .max(120),
  title: z.string().trim().min(1, 'Title is required.').max(120),
  titleKm: z.string().trim().max(160).nullable().optional(),
  level: z.string().trim().min(1, 'Level is required.').max(60),
  summary: z.string().trim().min(1, 'Summary is required.').max(300),
  description: z.string().trim().min(1, 'Description is required.').max(5000),
  durationWeeks: z.number().int().min(1).max(104),
  lessons: z.number().int().min(1).max(500),
  highlight: z.string().trim().min(1, 'Highlight is required.').max(80),
  theme: z.enum(['web', 'app', 'db', 'ui', 'ai', 'full']).default('web'),
  priceUsd: z.number().int().min(0).max(50000).default(0),
  syllabus: z.array(z.string().trim().min(1).max(200)).max(50).default([]),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(-1000).max(10000).default(0),
});

const courseUpdateSchema = courseSchema.partial();

const statusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'ENROLLED', 'CANCELLED']),
});

// ── Dashboard stats ─────────────────────────────────────────
router.get('/stats', async (_req, res, next) => {
  try {
    const [courses, publishedCourses, students, enrollments, grouped, recent] = await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { published: true } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.enrollment.count(),
      prisma.enrollment.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.enrollment.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { course: { select: { id: true, slug: true, title: true } } },
      }),
    ]);

    const byStatus: Record<'NEW' | 'CONTACTED' | 'ENROLLED' | 'CANCELLED', number> = {
      NEW: 0,
      CONTACTED: 0,
      ENROLLED: 0,
      CANCELLED: 0,
    };
    for (const row of grouped) {
      if (row.status in byStatus) {
        byStatus[row.status as keyof typeof byStatus] = row._count._all;
      }
    }

    res.json({
      courses,
      publishedCourses,
      students,
      enrollments,
      newEnrollments: byStatus.NEW,
      byStatus,
      recent,
    });
  } catch (err) {
    next(err);
  }
});

// ── Courses CRUD ────────────────────────────────────────────
router.get('/courses', async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: { _count: { select: { enrollments: true } } },
    });
    res.json(courses.map(serializeCourse));
  } catch (err) {
    next(err);
  }
});

router.get('/courses/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid course ID.' });
      return;
    }
    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    res.json(serializeCourse(course));
  } catch (err) {
    next(err);
  }
});

router.post('/courses', async (req, res, next) => {
  try {
    const parsed = courseSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid course data.' });
      return;
    }
    const existing = await prisma.course.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      res.status(409).json({ error: 'A course with this slug already exists.' });
      return;
    }
    const created = await prisma.course.create({
      data: {
        ...parsed.data,
        titleKm: parsed.data.titleKm ?? null,
        syllabus: JSON.stringify(parsed.data.syllabus),
      },
    });
    res.status(201).json(serializeCourse(created));
  } catch (err) {
    next(err);
  }
});

router.put('/courses/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid course ID.' });
      return;
    }
    const parsed = courseUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid course data.' });
      return;
    }

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      const slugTaken = await prisma.course.findUnique({ where: { slug: parsed.data.slug } });
      if (slugTaken) {
        res.status(409).json({ error: 'A course with this slug already exists.' });
        return;
      }
    }

    const { syllabus, ...rest } = parsed.data;
    const updated = await prisma.course.update({
      where: { id },
      data: {
        ...rest,
        ...(syllabus !== undefined ? { syllabus: JSON.stringify(syllabus) } : {}),
      },
    });
    res.json(serializeCourse(updated));
  } catch (err) {
    next(err);
  }
});

router.delete('/courses/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid course ID.' });
      return;
    }
    const existing = await prisma.course.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    await prisma.course.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// ── Enrollments management ──────────────────────────────────
router.get('/enrollments', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' && req.query.status ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = 20;

    const where = {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.enrollment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { course: { select: { id: true, slug: true, title: true } } },
      }),
      prisma.enrollment.count({ where }),
    ]);

    res.json({ items, total, page, pageSize });
  } catch (err) {
    next(err);
  }
});

router.patch('/enrollments/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enrollment ID.' });
      return;
    }
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const existing = await prisma.enrollment.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      res.status(404).json({ error: 'Enrollment not found.' });
      return;
    }
    const updated = await prisma.enrollment.update({
      where: { id },
      data: { status: parsed.data.status },
      include: { course: { select: { id: true, slug: true, title: true } } },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/enrollments/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enrollment ID.' });
      return;
    }
    const existing = await prisma.enrollment.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      res.status(404).json({ error: 'Enrollment not found.' });
      return;
    }
    await prisma.enrollment.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
