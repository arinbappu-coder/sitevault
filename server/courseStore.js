import { getFirestoreDb } from './firestoreDb.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '.data');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');
const FIRESTORE_COURSES_COLLECTION = 'sitevault_courses';
export const VIDEO_UPLOAD_DIR = path.join(__dirname, 'uploads', 'videos');
const VIDEO_FILENAME_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp4|webm|ogg)$/i;
const COURSE_CATALOG = [
  {
    title: 'Prompt Engineering',
    slug: 'prompt-engineering',
    description: 'Shaping single or chained AI responses',
    topics: 'Instructions, examples, formatting rules',
    technical: true,
  },
  {
    title: 'Context Engineering',
    slug: 'context-engineering',
    description: 'Feeding the right data at the right time',
    topics: 'RAG pipelines, memory, APIs, state',
    technical: true,
  },
  {
    title: 'Reverse Engineering',
    slug: 'reverse-engineering',
    description: 'Working backward from a finished artifact',
    topics: 'Binaries, network traffic, UI, hardware',
    technical: true,
  },
  {
    title: 'Chaos Engineering',
    slug: 'chaos-engineering',
    description: 'Testing system resilience under stress',
    topics: 'Production servers, network delays, faults',
    technical: true,
  },
  {
    title: 'Social Engineering',
    slug: 'social-engineering',
    description: 'Exploiting human trust and habits',
    topics: 'Communication, pretexting, psychology',
    technical: false,
  },
];

export class CourseStoreError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function ensureCatalogCourses(existingCourses) {
  const existingByCatalogSlug = new Map();
  const extraCourses = [];
  for (const course of existingCourses) {
    const catalog = COURSE_CATALOG.find((item) =>
      item.title.toLowerCase() === course.title.toLowerCase() ||
      item.slug === course.slug);
    if (catalog) existingByCatalogSlug.set(catalog.slug, course);
    else extraCourses.push(course);
  }

  return [
    ...COURSE_CATALOG.map((catalog) => {
      const course = existingByCatalogSlug.get(catalog.slug);
      if (!course) {
        return {
          ...catalog,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          lessons: [],
        };
      }
      return {
        ...course,
        ...catalog,
        id: course.id,
        createdAt: course.createdAt,
        lessons: (course.lessons || []).map((lesson) => ({
          ...lesson,
          likes: Number.isInteger(lesson.likes) && lesson.likes >= 0 ? lesson.likes : 0,
          likedBy: Array.isArray(lesson.likedBy) ? lesson.likedBy : [],
        })),
      };
    }),
    ...extraCourses,
  ];
}

function loadCourses() {
  try {
    const data = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf8'));
    if (!data || !Array.isArray(data.courses)) {
      throw new Error('Course storage has an invalid format.');
    }
    const migratedCourses = ensureCatalogCourses(data.courses);
    if (JSON.stringify(migratedCourses) !== JSON.stringify(data.courses)) {
      saveCourses(migratedCourses);
    }
    return migratedCourses;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const courses = ensureCatalogCourses([]);
    saveCourses(courses);
    return courses;
  }
}

function saveCourses(nextCourses) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(VIDEO_UPLOAD_DIR, { recursive: true });
  const temporaryFile = `${COURSES_FILE}.${uuidv4()}.tmp`;
  try {
    fs.writeFileSync(temporaryFile, JSON.stringify({ courses: nextCourses }, null, 2), { mode: 0o600 });
    fs.renameSync(temporaryFile, COURSES_FILE);
  } finally {
    if (fs.existsSync(temporaryFile)) fs.unlinkSync(temporaryFile);
  }
}

let courses = loadCourses();

function useFirestore() {
  return Boolean(getFirestoreDb());
}

export async function initStores() {
  const db = getFirestoreDb();
  if (!db) {
    courses = loadCourses();
    return;
  }
  const snapshot = await db.collection(FIRESTORE_COURSES_COLLECTION).get();
  const loaded = snapshot.docs.map((document) => document.data());
  courses = ensureCatalogCourses(loaded.length ? loaded : []);
  if (loaded.length === 0) {
    await persist(courses);
  }
}

async function persistCoursesToFirestore(nextCourses) {
  const db = getFirestoreDb();
  const batch = db.batch();
  for (const course of nextCourses) {
    batch.set(
      db.collection(FIRESTORE_COURSES_COLLECTION).doc(String(course.id)),
      course,
    );
  }
  await batch.commit();
}

function persist(nextCourses) {
  courses = nextCourses;
  if (useFirestore()) {
    persistCoursesToFirestore(nextCourses).catch((error) => {
      console.error('Failed to persist courses to Firestore:', error);
    });
  } else {
    saveCourses(nextCourses);
  }
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

function sortLessons(lessons) {
  return [...lessons].sort((a, b) => a.order - b.order || a.partNumber - b.partNumber);
}

function toCourseListing(course) {
  const catalog = COURSE_CATALOG.find((item) => item.slug === course.slug);
  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description || catalog?.description || '',
    topics: course.topics || catalog?.topics || '',
    technical: course.technical ?? catalog?.technical ?? false,
    lessons: sortLessons(course.lessons).map((lesson) => ({
      id: lesson.id,
      partNumber: lesson.partNumber,
      title: lesson.title,
      notes: lesson.notes,
      order: lesson.order,
      likes: Number.isInteger(lesson.likes) ? lesson.likes : 0,
      videoUrl: lesson.videoUrl || `/api/courses/videos/${encodeURIComponent(lesson.videoFile)}`,
      createdAt: lesson.createdAt,
      updatedAt: lesson.updatedAt,
    })),
  };
}

export function listCourses() {
  return courses.map(toCourseListing);
}

export function createCourse(title) {
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 80) {
    throw new CourseStoreError('Course name must be between 1 and 80 characters.');
  }
  const cleanTitle = title.trim();
  if (courses.some((course) => course.title.toLowerCase() === cleanTitle.toLowerCase())) {
    throw new CourseStoreError('A course with that name already exists.', 409);
  }
  const course = {
    id: uuidv4(),
    title: cleanTitle,
    slug: `${slugify(cleanTitle) || 'course'}-${uuidv4().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    lessons: [],
  };
  persist([...courses, course]);
  return toCourseListing(course);
}

function validateLessonFields(input, existingLesson = null) {
  const partNumber = Number(input.partNumber ?? existingLesson?.partNumber);
  const title = typeof input.title === 'string' ? input.title.trim() : existingLesson?.title;
  const notes = typeof input.notes === 'string' ? input.notes.trim() : existingLesson?.notes;
  const order = input.order === undefined ? (existingLesson?.order ?? partNumber) : Number(input.order);

  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 999) {
    throw new CourseStoreError('Part number must be a whole number from 1 to 999.');
  }
  if (typeof title !== 'string' || !title || title.length > 160) {
    throw new CourseStoreError('Lesson title must be between 1 and 160 characters.');
  }
  if (typeof notes !== 'string' || notes.length > 6000) {
    throw new CourseStoreError('Lesson notes must be 6,000 characters or fewer.');
  }
  if (!Number.isInteger(order) || order < 1 || order > 9999) {
    throw new CourseStoreError('Lesson order must be a whole number from 1 to 9,999.');
  }
  return { partNumber, title, notes, order };
}

function validateVideoUrl(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 2048) {
    throw new CourseStoreError('Provide an HTTPS video or YouTube URL, or upload a video file.');
  }
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new CourseStoreError('Video URL must be a valid HTTPS URL.');
  }
  const isYouTubeHost = ['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname);
  const isYouTubeVideo = isYouTubeHost && (
    (['youtube.com', 'www.youtube.com'].includes(url.hostname) &&
      url.pathname === '/watch' &&
      /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get('v') || '')) ||
    (url.hostname === 'youtu.be' &&
      /^\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname))
  );
  const isDirectVideo = /\.(mp4|webm|ogg)$/i.test(url.pathname);
  if (url.protocol !== 'https:' || url.username || url.password || (!isYouTubeVideo && !isDirectVideo)) {
    throw new CourseStoreError('Video URLs must use HTTPS and be a YouTube watch link or a direct .mp4, .webm, or .ogg file.');
  }
  return url.toString();
}

export function createLesson(courseId, input) {
  const course = courses.find((item) => item.id === courseId);
  if (!course) throw new CourseStoreError('Course not found.', 404);
  const fields = validateLessonFields(input);
  if (course.lessons.some((lesson) => lesson.partNumber === fields.partNumber)) {
    throw new CourseStoreError('That part number is already used in this course.', 409);
  }
  const videoFile = input.videoFile || null;
  const videoUrl = input.videoUrl ? validateVideoUrl(input.videoUrl) : null;
  if (videoFile && videoUrl) {
    throw new CourseStoreError('Upload a video file or provide a video URL, not both.');
  }
  if ((!videoFile || !VIDEO_FILENAME_PATTERN.test(videoFile)) && !videoUrl) {
    throw new CourseStoreError('Upload a video file or provide an HTTPS video or YouTube URL.');
  }
  const now = new Date().toISOString();
  const lesson = {
    id: uuidv4(),
    ...fields,
    likes: 0,
    likedBy: [],
    videoFile: videoFile && VIDEO_FILENAME_PATTERN.test(videoFile) ? videoFile : null,
    videoUrl,
    createdAt: now,
    updatedAt: now,
  };
  const nextCourses = courses.map((item) =>
    item.id === courseId ? { ...item, lessons: sortLessons([...item.lessons, lesson]) } : item,
  );
  persist(nextCourses);
  return toCourseListing(nextCourses.find((item) => item.id === courseId));
}

export function updateLesson(lessonId, input) {
  const course = courses.find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  if (!course) throw new CourseStoreError('Lesson not found.', 404);
  const existing = course.lessons.find((lesson) => lesson.id === lessonId);
  const fields = validateLessonFields(input, existing);
  if (course.lessons.some((lesson) => lesson.id !== lessonId && lesson.partNumber === fields.partNumber)) {
    throw new CourseStoreError('That part number is already used in this course.', 409);
  }

  let videoFile = existing.videoFile;
  let videoUrl = existing.videoUrl;
  if (input.videoFile) {
    if (!VIDEO_FILENAME_PATTERN.test(input.videoFile)) throw new CourseStoreError('Uploaded video file name is invalid.');
    videoFile = input.videoFile;
    videoUrl = null;
  } else if (typeof input.videoUrl === 'string' && input.videoUrl.trim()) {
    videoUrl = validateVideoUrl(input.videoUrl);
    videoFile = null;
  }

  const updated = {
    ...existing,
    ...fields,
    videoFile,
    videoUrl,
    updatedAt: new Date().toISOString(),
  };
  const remaining = sortLessons(course.lessons.filter((lesson) => lesson.id !== lessonId));
  const insertionIndex = Math.min(fields.order - 1, remaining.length);
  remaining.splice(insertionIndex, 0, updated);
  const reordered = remaining.map((lesson, index) => ({ ...lesson, order: index + 1 }));
  const nextCourses = courses.map((item) => item.id === course.id
    ? { ...item, lessons: reordered }
    : item);
  persist(nextCourses);
  return {
    course: toCourseListing(nextCourses.find((item) => item.id === course.id)),
    previousVideoFile: existing.videoFile !== updated.videoFile ? existing.videoFile : null,
  };
}

export function deleteLesson(lessonId) {
  const course = courses.find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  if (!course) throw new CourseStoreError('Lesson not found.', 404);
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const nextCourses = courses.map((item) => item.id === course.id
    ? { ...item, lessons: item.lessons.filter((entry) => entry.id !== lessonId) }
    : item);
  persist(nextCourses);
  return { videoFile: lesson.videoFile, course: toCourseListing(nextCourses.find((item) => item.id === course.id)) };
}

export function likeLesson(lessonId, likerId) {
  if (typeof likerId !== 'string' || !likerId.trim() || likerId.length > 200) {
    throw new CourseStoreError('A valid user or session identifier is required.');
  }
  const course = courses.find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  if (!course) throw new CourseStoreError('Lesson not found.', 404);
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const likedBy = Array.isArray(lesson.likedBy) ? lesson.likedBy : [];
  const alreadyLiked = likedBy.includes(likerId);
  if (!alreadyLiked) {
    const updatedLesson = {
      ...lesson,
      likes: (Number.isInteger(lesson.likes) && lesson.likes >= 0 ? lesson.likes : 0) + 1,
      likedBy: [...likedBy, likerId],
    };
    persist(courses.map((item) => item.id === course.id
      ? { ...item, lessons: item.lessons.map((entry) => entry.id === lessonId ? updatedLesson : entry) }
      : item));
  }
  const updated = courses.find((item) => item.id === course.id).lessons.find((item) => item.id === lessonId);
  return { likes: updated.likes, liked: !alreadyLiked };
}

export function isSafeVideoFilename(filename) {
  return typeof filename === 'string' && VIDEO_FILENAME_PATTERN.test(filename);
}
