import { Router } from 'express';
import { prisma } from '../db.js';
import { serializeCourse } from '../serializers.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    res.json(courses.map(serializeCourse));
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const course = await prisma.course.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    res.json(serializeCourse(course));
  } catch (err) {
    next(err);
  }
});

export default router;
