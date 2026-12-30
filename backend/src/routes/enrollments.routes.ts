import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth } from '../auth.js';
import { prisma } from '../db.js';

const router = Router();

const createEnrollmentSchema = z
  .object({
    type: z.enum(['TRIAL', 'CONTACT']).default('TRIAL'),
    fullName: z.string().trim().min(1, 'Full name is required.').max(120),
    email: z.string().trim().email('Please enter a valid email.').max(160),
    phone: z.string().trim().max(40).optional(),
    message: z.string().trim().max(2000).optional(),
    courseId: z.number().int().positive().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'TRIAL' && !data.courseId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['courseId'],
        message: 'Please select a course for your free trial.',
      });
    }
    if (data.type === 'CONTACT' && !data.message) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message'],
        message: 'Please write a message.',
      });
    }
  });

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = createEnrollmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' });
      return;
    }

    const { type, fullName, email, phone, message, courseId } = parsed.data;
    if (courseId) {
      const courseExists = await prisma.course.findFirst({
        where: { id: courseId, published: true },
        select: { id: true },
      });
      if (!courseExists) {
        res.status(400).json({ error: 'Selected course was not found.' });
        return;
      }
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        type,
        status: 'NEW',
        fullName,
        email: email.toLowerCase(),
        phone: phone || null,
        message: message || null,
        courseId: courseId ?? null,
        userId: req.user?.id ?? null,
      },
      include: {
        course: { select: { id: true, slug: true, title: true } },
      },
    });

    res.status(201).json(enrollment);
  } catch (err) {
    next(err);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { id: true, slug: true, title: true } },
      },
    });
    res.json(enrollments);
  } catch (err) {
    next(err);
  }
});

export default router;
