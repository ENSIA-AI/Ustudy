import { USER_PROFILE, USER_TYPE } from '../userConfig';

const ACTIVE_PROFILE = USER_PROFILE[USER_TYPE] ?? USER_PROFILE.student;
const STORAGE_PREFIX = 'coursehub_demo';

const storageKey = (suffix) => `${STORAGE_PREFIX}_${suffix}`;

const readFromStorage = (suffix, fallback = []) => {
  try {
    const raw = localStorage.getItem(storageKey(suffix));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeToStorage = (suffix, value) => {
  localStorage.setItem(storageKey(suffix), JSON.stringify(value));
};

const DEMO_COURSES = [
  {
    _id: '1',
    id: '1',
    title: 'Modern React Fundamentals',
    description: 'Master hooks, state management, and component patterns with practical examples.',
    category: 'Web Development',
    difficulty: 'Intermediate',
    duration: '8 weeks',
    price: 99,
    students: 320,
    rating: 4.6,
    status: 'Published',
    lessons: 42,
    thumbnail: 'https://source.unsplash.com/640x360/?react,javascript',
    instructorId: { name: 'Demo Instructor', email: 'instructor@demo.com' },
    studentsEnrolled: [],
  },
  {
    _id: '2',
    id: '2',
    title: 'Intro to Machine Learning',
    description: 'Learn supervised and unsupervised learning with Python notebooks.',
    category: 'Data Science',
    difficulty: 'Beginner',
    duration: '10 weeks',
    price: 0,
    students: 540,
    rating: 4.8,
    status: 'Published',
    lessons: 55,
    thumbnail: 'https://source.unsplash.com/640x360/?ai,machine-learning',
    instructorId: { name: 'Demo Instructor', email: 'instructor@demo.com' },
    studentsEnrolled: [],
  },
  {
    _id: '3',
    id: '3',
    title: 'Advanced UI Design Systems',
    description: 'Design scalable, accessible design systems with tokens and documentation.',
    category: 'Design',
    difficulty: 'Advanced',
    duration: '6 weeks',
    price: 149,
    students: 210,
    rating: 4.5,
    status: 'Published',
    lessons: 28,
    thumbnail: 'https://source.unsplash.com/640x360/?design,ui',
    instructorId: { name: 'Demo Instructor', email: 'instructor@demo.com' },
    studentsEnrolled: [],
  },
];

const simulateNetwork = (callback) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(callback());
      } catch (error) {
        reject(error);
      }
    }, 200);
  });

const getDeletedIds = () => readFromStorage('deletedCourses');
const getCustomCourses = () => readFromStorage('customCourses');
const getEnrolledCourseIds = () => readFromStorage('enrolledCourses');

const setDeletedIds = (ids) => writeToStorage('deletedCourses', ids);
const setCustomCourses = (courses) => writeToStorage('customCourses', courses);
const setEnrolledCourseIds = (ids) => writeToStorage('enrolledCourses', ids);

const normalizeCourseId = (course) => course._id || course.id;

const getAllCourses = () => {
  const deletedIds = new Set(getDeletedIds());
  const customCourses = getCustomCourses();
  const availableDemo = DEMO_COURSES.filter((course) => {
    const courseId = normalizeCourseId(course);
    return !deletedIds.has(courseId);
  });

  return [...availableDemo, ...customCourses];
};

const getEnrolledCourses = () => {
  const enrolledIds = new Set(getEnrolledCourseIds());
  return getAllCourses().filter((course) => enrolledIds.has(normalizeCourseId(course)));
};

const getAvailableCourses = () => {
  const enrolledIds = new Set(getEnrolledCourseIds());
  return getAllCourses().filter((course) => !enrolledIds.has(normalizeCourseId(course)));
};

const ensureUniqueTitle = (courses, proposedTitle, currentId = null) => {
  const normalized = proposedTitle.toLowerCase().trim();
  const hasDuplicate = courses.some((course) => {
    const isSameCourse = currentId && normalizeCourseId(course) === currentId;
    return !isSameCourse && course.title.toLowerCase().trim() === normalized;
  });

  if (hasDuplicate) {
    throw new Error('A course with this title already exists');
  }
};

const demoAPI = {
  list: () =>
    simulateNetwork(() => ({
      courses: getAllCourses(),
    })),

  getEnrolledCourses: () =>
    simulateNetwork(() => ({
      courses: getEnrolledCourses(),
    })),

  getAvailableCourses: () =>
    simulateNetwork(() => ({
      courses: getAvailableCourses(),
    })),

  enroll: (id) =>
    simulateNetwork(() => {
      const enrolledSet = new Set(getEnrolledCourseIds());
      enrolledSet.add(id);
      setEnrolledCourseIds(Array.from(enrolledSet));
      return { message: 'Enrolled successfully' };
    }),

  unenroll: (id) =>
    simulateNetwork(() => {
      const updated = getEnrolledCourseIds().filter((courseId) => courseId !== id);
      setEnrolledCourseIds(updated);
      return { message: 'Unenrolled successfully' };
    }),

  create: (courseData) =>
    simulateNetwork(() => {
      const customCourses = getCustomCourses();
      ensureUniqueTitle([...DEMO_COURSES, ...customCourses], courseData.title);

      const courseId = Date.now().toString();
      const newCourse = {
        ...courseData,
        _id: courseId,
        id: courseId,
        instructorId: {
          name: ACTIVE_PROFILE.name || 'Configured Instructor',
          email: ACTIVE_PROFILE.email || 'instructor@example.com',
        },
        studentsEnrolled: [],
        views: 0,
        students: 0,
        rating: 0,
      };

      customCourses.unshift(newCourse);
      setCustomCourses(customCourses);

      return { course: newCourse };
    }),

  update: (id, courseData) =>
    simulateNetwork(() => {
      const customCourses = getCustomCourses();
      const allCourses = [...customCourses];
      let courseIndex = allCourses.findIndex((course) => normalizeCourseId(course) === id);

      if (courseIndex === -1) {
        const demoCourse = DEMO_COURSES.find((course) => normalizeCourseId(course) === id);
        if (!demoCourse) {
          throw new Error('Course not found');
        }

        allCourses.push({ ...demoCourse, _id: id, id });
        courseIndex = allCourses.length - 1;
      }

      ensureUniqueTitle([...DEMO_COURSES, ...allCourses], courseData.title, id);

      const updatedCourse = {
        ...allCourses[courseIndex],
        ...courseData,
        _id: id,
        id,
      };

      allCourses[courseIndex] = updatedCourse;
      setCustomCourses(allCourses);

      return { course: updatedCourse };
    }),

  delete: (id) =>
    simulateNetwork(() => {
      const isDemoCourse = DEMO_COURSES.some((course) => normalizeCourseId(course) === id);

      if (isDemoCourse) {
        const deletedIds = new Set(getDeletedIds());
        deletedIds.add(id);
        setDeletedIds(Array.from(deletedIds));
      } else {
        const remainingCustom = getCustomCourses().filter(
          (course) => normalizeCourseId(course) !== id,
        );
        setCustomCourses(remainingCustom);
      }

      const updatedEnrolled = getEnrolledCourseIds().filter((courseId) => courseId !== id);
      setEnrolledCourseIds(updatedEnrolled);

      return { message: 'Course deleted successfully' };
    }),

  getAnalytics: () =>
    simulateNetwork(() => {
      const courses = getAllCourses();
      const totalCourses = courses.length;
      const totalStudents = courses.reduce((sum, course) => {
        const enrolled = Array.isArray(course.studentsEnrolled)
          ? course.studentsEnrolled.length
          : course.students || 0;
        return sum + enrolled;
      }, 0);

      const totalViews = courses.reduce((sum, course) => sum + (course.views || 0), 0);

      const courseAnalytics = courses.map((course) => {
        const enrolled = Array.isArray(course.studentsEnrolled)
          ? course.studentsEnrolled.length
          : course.students || 0;
        const views = course.views || 0;
        const engagement = views > 0 ? ((enrolled / views) * 100).toFixed(1) : '0';

        return {
          id: normalizeCourseId(course),
          title: course.title,
          enrolled,
          views,
          engagement,
        };
      });

      return {
        totalCourses,
        totalStudents,
        totalViews,
        courses: courseAnalytics,
      };
    }),
};

export const coursesAPI = {
  getAllCourses: () => demoAPI.list(),
  getEnrolledCourses: () => demoAPI.getEnrolledCourses(),
  getAvailableCourses: () => demoAPI.getAvailableCourses(),
  getCourse: (id) =>
    simulateNetwork(() => ({
      course: getAllCourses().find((course) => normalizeCourseId(course) === id) || null,
    })),
  create: (courseData) => demoAPI.create(courseData),
  update: (id, courseData) => demoAPI.update(id, courseData),
  delete: (id) => demoAPI.delete(id),
  enroll: (id) => demoAPI.enroll(id),
  unenroll: (id) => demoAPI.unenroll(id),
  getAnalytics: () => demoAPI.getAnalytics(),
};

