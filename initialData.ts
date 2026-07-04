import { User, Role, Course, Progress, Query } from './types';
import { TRADITIONAL_USER_AVATAR } from './constants';

// ============================================================
// This file seeds a fresh MongoDB (dataService.fetchAllData) and
// also powers offline/localStorage fallback mode when the API server
// is unreachable. It previously contained unrelated demo data (Marvel
// character instructor names over an Indian engineering-college course
// catalog) — replaced here with the real New Horizons catalog, matching
// server/seed_full.js so both seeding paths agree with each other.
// ============================================================

// ---------- Instructors ----------
// One instructor per subject area. Real names for a real institute —
// swap these for actual staff records whenever convenient; the shape
// (id/name/username/password/role) is all that matters downstream.
const instructorPool = [
  { name: 'Adaeze Okafor', username: 'aokafor', focus: 'Networking' },
  { name: 'Chinedu Bello', username: 'cbello', focus: 'Cyber Security A' },
  { name: 'Ngozi Adeyemi', username: 'nadeyemi', focus: 'Cyber Security B' },
  { name: 'Tunde Balogun', username: 'tbalogun', focus: 'General IT' },
  { name: 'Folake Adeoye', username: 'fadeoye', focus: 'Graphics & Design' },
  { name: 'Emeka Nwosu', username: 'enwosu', focus: 'Data & Cloud' },
  { name: 'Ifeoma Chukwu', username: 'ichukwu', focus: 'Programming' },
  { name: 'Segun Alabi', username: 'salabi', focus: 'Full Stack & Mobile' },
  { name: 'Amaka Eze', username: 'aeze', focus: 'E-Business' },
  { name: 'Bayo Ogundimu', username: 'bogundimu', focus: 'ICT & Finance AI' },
];

const newInstructors: User[] = instructorPool.map((inst, index) => ({
  id: index + 1,
  name: `${inst.name} (Instructor)`,
  displayName: inst.name,
  username: inst.username,
  password: 'instrpass',
  role: Role.Instructor,
  enrolledCourseIds: [],
  profilePicture: TRADITIONAL_USER_AVATAR,
  contactEmail: `${inst.username}@newhorizonsnigeria.com`,
}));

const instructorIdByFocus = new Map(instructorPool.map((inst, index) => [inst.focus, index + 1]));

// ---------- Admins ----------
// Usernames/passwords match server/seed_full.js so both seeding paths
// (fresh MongoDB auto-seed, and offline fallback) log in identically.
const admins: User[] = [
  { id: 501, name: 'Admin User', displayName: 'Site Admin', username: 'admin', password: 'adminpass', role: Role.Admin, enrolledCourseIds: [], profilePicture: TRADITIONAL_USER_AVATAR, contactEmail: 'admin@newhorizonsnigeria.com' },
  { id: 502, name: 'Director User', displayName: 'Director', username: 'director', password: 'directorpass', role: Role.Admin, enrolledCourseIds: [], profilePicture: TRADITIONAL_USER_AVATAR, contactEmail: 'director@newhorizonsnigeria.com' },
];

// ---------- Students ----------
const studentNames = [
  'Aaron Michael', 'Abdulrazaq Musa', 'Akachi Nwankwo', 'Blessing Uche',
  'Chiamaka Obi', 'Daniel Eze', 'Damilola Fashola', 'Esther Johnson',
  'Fatima Bello', 'Gbenga Adewale', 'Halima Sani', 'Ifeanyi Okoro',
  'Joy Effiong', 'Kelechi Anya', 'Lawal Ibrahim', 'Maryam Yusuf',
  'Ndidi Chukwuemeka', 'Olamide Ajayi', 'Precious Okonkwo', 'Ridwan Lawal',
];

const students: User[] = studentNames.map((name, index) => ({
  id: 601 + index,
  name,
  displayName: name.split(' ')[0],
  username: `student${index + 1}`,
  password: 'studentpass',
  role: Role.Student,
  enrolledCourseIds: [],
  profilePicture: TRADITIONAL_USER_AVATAR,
  contactEmail: `student${index + 1}@newhorizonsnigeria.com`,
}));

export const INITIAL_USERS: User[] = [...newInstructors, ...admins, ...students];

// ---------- Courses ----------
// Matches server/seed_full.js exactly (33 courses across the flyer's
// categories) so a fresh MongoDB and offline mode never disagree.
const courseData: { title: string; category: string; description: string }[] = [
  { title: 'ICT Fundamentals', category: 'ICT & Finance AI', description: 'Foundational computer literacy: hardware, operating systems, file management, and everyday productivity tools.' },
  { title: 'Networking - CompTIA N+', category: 'Networking', description: 'Core networking concepts, protocols, and infrastructure — preparation for the CompTIA Network+ certification.' },
  { title: 'Networking - CCNA', category: 'Networking', description: 'Cisco networking fundamentals: routing, switching, and network administration for the CCNA certification track.' },
  { title: 'Networking - CCNP', category: 'Networking', description: 'Advanced Cisco networking: enterprise routing, troubleshooting, and network design for the CCNP certification.' },
  { title: 'Cyber Security - CompTIA Security+', category: 'Cyber Security A', description: 'Foundational cybersecurity principles, threat management, and risk mitigation for the Security+ certification.' },
  { title: 'Cyber Security - CompTIA Pen Test+', category: 'Cyber Security A', description: 'Ethical hacking and penetration testing methodology, tools, and reporting.' },
  { title: 'Cyber Security - CompTIA SecAI+', category: 'Cyber Security B', description: 'Securing AI systems and using AI-assisted tools in modern security operations.' },
  { title: 'Cyber Security - CEH v13 AI', category: 'Cyber Security B', description: 'Certified Ethical Hacker curriculum covering offensive security techniques, updated with AI-driven attack and defense methods.' },
  { title: 'Cyber Security - CISM', category: 'Cyber Security B', description: 'Information security management: governance, risk, and program leadership for the CISM certification.' },
  { title: 'Cyber Security - CISSP', category: 'Cyber Security B', description: 'Advanced, broad-based information security curriculum for the CISSP certification.' },
  { title: 'CompTIA A+', category: 'General IT', description: 'Hardware and software troubleshooting fundamentals for IT support roles.' },
  { title: 'ITIL Foundation', category: 'General IT', description: 'IT service management best practices and the ITIL framework.' },
  { title: 'CRM (MS Dynamics)', category: 'General IT', description: 'Customer relationship management using Microsoft Dynamics: sales, service, and automation.' },
  { title: 'Office 365', category: 'General IT', description: 'Practical, everyday mastery of the Microsoft 365 productivity suite.' },
  { title: 'Graphics & Multimedia - Graphics Design & Video Editing', category: 'Graphics & Design', description: 'Visual design fundamentals and video editing workflows using industry-standard tools.' },
  { title: 'Graphics & Multimedia - Advanced Video Editing', category: 'Graphics & Design', description: 'Advanced editing techniques, color grading, and motion graphics for professional video production.' },
  { title: 'UI/UX (Product) Design', category: 'Graphics & Design', description: 'User-centered design principles, wireframing, prototyping, and usability testing for digital products.' },
  { title: 'Web Design', category: 'Graphics & Design', description: 'Designing and building responsive, accessible websites with modern layout and styling techniques.' },
  { title: 'Excel Analytics & Presentation', category: 'Data & Cloud', description: 'Advanced Excel formulas, pivot tables, and data storytelling for business analysis.' },
  { title: 'Data Analysis', category: 'Data & Cloud', description: 'Practical data analysis: cleaning, exploring, and visualizing data to support real business decisions.' },
  { title: 'Cloud - Azure', category: 'Data & Cloud', description: 'Core Microsoft Azure services, deployment, and cloud administration fundamentals.' },
  { title: 'Cloud - AWS', category: 'Data & Cloud', description: 'Core Amazon Web Services concepts, architecture, and hands-on cloud deployment.' },
  { title: 'Python Programming', category: 'Programming', description: 'Programming fundamentals through Python: syntax, data structures, and real-world scripting projects.' },
  { title: 'Microsoft Technology (C#)', category: 'Programming', description: 'Object-oriented programming and application development with C# and the .NET ecosystem.' },
  { title: 'Java Technology', category: 'Programming', description: 'Core Java programming and object-oriented software development.' },
  { title: 'Full Stack Web Development', category: 'Full Stack & Mobile', description: 'End-to-end web development: front-end interfaces, back-end services, and databases.' },
  { title: 'Full Stack Software Development', category: 'Full Stack & Mobile', description: 'Broader full-stack software engineering practice across multiple languages and frameworks.' },
  { title: 'Mobile Application Development', category: 'Full Stack & Mobile', description: 'Building mobile apps for Android and iOS: UI, core logic, and deployment fundamentals.' },
  { title: 'Blockchain', category: 'Full Stack & Mobile', description: 'Blockchain fundamentals: distributed ledgers, smart contracts, and decentralized application concepts.' },
  { title: 'E-Business - Digital Marketing & Analytics', category: 'E-Business', description: 'Digital marketing strategy, campaign analytics, and audience growth for online businesses.' },
  { title: 'E-Business - Project Management Professional', category: 'E-Business', description: 'Project management principles and practice, aligned with PMP certification standards.' },
  { title: 'E-Business - Scrum & More', category: 'E-Business', description: 'Agile and Scrum practices for managing modern product and software teams.' },
  { title: 'AI for Accounting & Finance', category: 'ICT & Finance AI', description: 'Applying AI tools to accounting, financial analysis, and reporting workflows.' },
];

export const INITIAL_COURSES: Course[] = courseData.map((course, index) => {
  const instructorId = instructorIdByFocus.get(course.category);
  return {
    id: index + 1,
    title: course.title,
    description: course.description,
    instructorIds: instructorId ? [instructorId] : [],
    // Branded initials-avatar thumbnail (navy background, matches the
    // New Horizons palette) — swap for real thumbnails when available.
    imageUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&background=004B98&size=512&font-size=0.28&bold=true&color=fff`,
    lessons: [
      { id: index * 10 + 1, title: 'Introduction & Foundations', type: 'text', content: course.description },
      { id: index * 10 + 2, title: 'Core Skills & Techniques', type: 'text', content: 'Placeholder lesson content — replace with full curriculum, or generate a draft with the AI course-content tool (see Implementation Plan v3, Section 4) and publish after instructor review.' },
      { id: index * 10 + 3, title: 'Applied Project & Assessment', type: 'text', content: 'Placeholder lesson content — replace with full curriculum, or generate a draft with the AI course-content tool (see Implementation Plan v3, Section 4) and publish after instructor review.' },
    ],
    reviews: [],
  };
});

export const INITIAL_PROGRESS: Progress[] = [];

export const INITIAL_QUERIES: Query[] = [];
