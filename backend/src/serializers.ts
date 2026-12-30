import type { Course } from '@prisma/client';

export function serializeCourse<T extends Course>(course: T) {
  let syllabus: string[] = [];
  try {
    const parsed = JSON.parse(course.syllabus);
    if (Array.isArray(parsed)) {
      syllabus = parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    syllabus = [];
  }
  return {
    ...course,
    syllabus,
  };
}

export function parsePositiveInt(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}
