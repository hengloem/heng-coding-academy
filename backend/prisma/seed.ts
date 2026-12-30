import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const COURSES = [
  {
    slug: 'web-development',
    title: 'Web Development',
    titleKm: 'អភិវឌ្ឍន៍គេហទំព័រ',
    level: 'Beginner–Pro',
    summary: 'HTML, CSS, JavaScript, Angular & Node.js. Build real-world responsive websites from scratch.',
    description:
      'Master modern web development from first principles. You will start with semantic HTML5 and responsive CSS, progress through modern TypeScript and Angular, and connect your frontend to Node.js APIs. Every week ends with a practical Khmer-guided lab and code review.',
    durationWeeks: 12,
    lessons: 48,
    highlight: 'Live Projects',
    theme: 'web',
    priceUsd: 240,
    sortOrder: 1,
    published: true,
    syllabus: [
      'Semantic HTML5, Accessibility & SEO fundamentals',
      'Modern CSS3, Flexbox, Grid & responsive design',
      'JavaScript & TypeScript essentials',
      'Angular components, signals, routing & reactive forms',
      'REST APIs with Node.js, Express & SQL',
      'Deployment, Git workflow & capstone project',
    ],
  },
  {
    slug: 'mobile-app-flutter',
    title: 'Mobile App (Flutter)',
    titleKm: 'អភិវឌ្ឍន៍កម្មវិធីទូរស័ព្ទ',
    level: 'Intermediate',
    summary: 'Build cross-platform Android & iOS apps using Dart & Flutter with real deployment experience.',
    description:
      'Learn to build fast, expressive mobile apps for both Android and iOS from a single codebase. Covers Dart fundamentals, responsive Flutter layouts, state management, REST/Firebase integration, and publishing to Google Play and the App Store.',
    durationWeeks: 10,
    lessons: 36,
    highlight: 'App Publish',
    theme: 'app',
    priceUsd: 260,
    sortOrder: 2,
    published: true,
    syllabus: [
      'Dart language fundamentals & async programming',
      'Flutter widgets, theming & Khmer typography',
      'Navigation, forms & state management',
      'Connecting to REST APIs & local persistence',
      'Testing, performance profiling & store release',
    ],
  },
  {
    slug: 'sql-database-design',
    title: 'SQL & Database Design',
    titleKm: 'រចនា និងគ្រប់គ្រងមូលដ្ឋានទិន្នន័យ SQL',
    level: 'All Levels',
    summary: 'MS SQL Server, MySQL, stored procedures, indexing, and database architecture for real systems.',
    description:
      'Designed for aspiring backend developers, analysts, and banking/enterprise IT staff in Cambodia. Learn relational modeling, complex SQL queries, stored procedures, transactions, indexing, and query tuning on real business datasets.',
    durationWeeks: 8,
    lessons: 28,
    highlight: 'Case Studies',
    theme: 'db',
    priceUsd: 180,
    sortOrder: 3,
    published: true,
    syllabus: [
      'Relational database modeling & normalization (1NF–3NF)',
      'SELECT, JOINs, subqueries, CTEs & window functions',
      'Stored procedures, views, triggers & transactions',
      'Indexing strategies & execution plan optimization',
      'Backup, security & real banking/POS case studies',
    ],
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX Design',
    titleKm: 'រចនា UI/UX',
    level: 'Beginner',
    summary: 'Figma, design principles, prototyping, user research — create beautiful & usable interfaces.',
    description:
      'Turn ideas into clear, delightful digital products. Learn user research, wireframing, typography (including Khmer & Latin pairing), component libraries in Figma, interactive prototyping, and developer handoff.',
    durationWeeks: 6,
    lessons: 22,
    highlight: 'Portfolio',
    theme: 'ui',
    priceUsd: 150,
    sortOrder: 4,
    published: true,
    syllabus: [
      'Design thinking, user personas & user flows',
      'Visual hierarchy, color systems & Khmer/English typography',
      'Figma Auto Layout, components & design tokens',
      'Interactive prototyping & usability testing',
      'Portfolio case study & developer handoff',
    ],
  },
  {
    slug: 'ai-machine-learning',
    title: 'AI & Machine Learning',
    titleKm: 'បញ្ញាសិប្បនិម្មិត និង Machine Learning',
    level: 'Advanced',
    summary: 'Python, TensorFlow, data science fundamentals, and building AI-powered products for Cambodian market.',
    description:
      'Build a strong practical foundation in Python data science, supervised & unsupervised learning, neural networks, and modern LLM-powered applications tailored to real problems in Cambodia.',
    durationWeeks: 14,
    lessons: 52,
    highlight: 'AI Projects',
    theme: 'ai',
    priceUsd: 350,
    sortOrder: 5,
    published: true,
    syllabus: [
      'Python, NumPy, Pandas & data visualization',
      'Supervised & unsupervised ML with scikit-learn',
      'Deep learning fundamentals with TensorFlow / Keras',
      'NLP & LLM API integration for Khmer/English apps',
      'Model evaluation, deployment & capstone AI product',
    ],
  },
  {
    slug: 'full-stack-bootcamp',
    title: 'Full-Stack Bootcamp',
    titleKm: 'កម្មវិធីបណ្តុះបណ្តាល Full-Stack',
    level: 'Bootcamp',
    summary: 'Intensive 6-month program: Front-end, Back-end, Database, DevOps — job-ready graduation guarantee.',
    description:
      'Our flagship 24-week career-launch program. Go from zero coding experience to a job-ready full-stack software engineer with weekly mentorship, team Agile sprints, mock interviews, and direct introductions to Phnom Penh hiring partners.',
    durationWeeks: 24,
    lessons: 120,
    highlight: 'Job Assist',
    theme: 'full',
    priceUsd: 680,
    sortOrder: 6,
    published: true,
    syllabus: [
      'Phase 1: Web Foundations, Git & TypeScript',
      'Phase 2: Angular Frontend Architecture & UI Systems',
      'Phase 3: Backend APIs, Authentication & Relational Databases',
      'Phase 4: Testing, Docker, CI/CD & Cloud Deployment',
      'Phase 5: Team Capstone, CV Clinic & Hiring Partner Demo Day',
    ],
  },
];

async function main() {
  for (const c of COURSES) {
    await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        titleKm: c.titleKm,
        level: c.level,
        summary: c.summary,
        description: c.description,
        durationWeeks: c.durationWeeks,
        lessons: c.lessons,
        highlight: c.highlight,
        theme: c.theme,
        priceUsd: c.priceUsd,
        sortOrder: c.sortOrder,
        published: c.published,
        syllabus: JSON.stringify(c.syllabus),
      },
      create: {
        ...c,
        syllabus: JSON.stringify(c.syllabus),
      },
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@hengcoding.edu.kh').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Academy Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log(`Seeded ${COURSES.length} courses and admin user (${adminEmail}).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
