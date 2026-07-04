import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import { Course, Center, User } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MONGO = 'mongodb://127.0.0.1:27017/smartlms';

const centers = [
  'Ikeja','Akoka','Ajah','Lekki','Festac','Surulere','Egbeda','Ikorodu','Abeokuta','Akure 1','Akure 2','Ado-Ekiti','Akute','Abuja','Ibadan','Ogbomoso','Port Harcourt'
];

const courses = [
  'ICT Fundamentals',
  'Networking - CompTIA N+',
  'Networking - CCNA',
  'Networking - CCNP',
  'Cyber Security - CompTIA Security+',
  'Cyber Security - CompTIA Pen Test+',
  'Cyber Security - CompTIA SecAI+',
  'Cyber Security - CEH v13 AI',
  'Cyber Security - CISM',
  'Cyber Security - CISSP',
  'CompTIA A+',
  'ITIL Foundation',
  'CRM (MS Dynamics)',
  'Office 365',
  'Graphics & Multimedia - Graphics Design & Video Editing',
  'Graphics & Multimedia - Advanced Video Editing',
  'UI/UX (Product) Design',
  'Web Design',
  'Excel Analytics & Presentation',
  'Data Analysis',
  'Cloud - Azure',
  'Cloud - AWS',
  'Python Programming',
  'Microsoft Technology (C#)',
  'Java Technology',
  'Full Stack Web Development',
  'Full Stack Software Development',
  'Mobile Application Development',
  'Blockchain',
  'E-Business - Digital Marketing & Analytics',
  'E-Business - Project Management Professional',
  'E-Business - Scrum & More',
  'AI for Accounting & Finance'
];

const sampleUsers = [];
let nextId = 2000;

// admins
sampleUsers.push({ id: ++nextId, name: 'Admin User', displayName: 'Site Admin', username: 'admin', password: 'adminpass', role: 'Admin', contactEmail: 'admin@example.com' });
sampleUsers.push({ id: ++nextId, name: 'Director User', displayName: 'Director', username: 'director', password: 'directorpass', role: 'Admin', contactEmail: 'director@example.com' });

// instructors
sampleUsers.push({ id: ++nextId, name: 'Olivia Instructor', displayName: 'Olivia', username: 'olivia', password: 'instrpass', role: 'Instructor', contactEmail: 'olivia@nhc.com' });
sampleUsers.push({ id: ++nextId, name: 'Daniel Instructor', displayName: 'Daniel', username: 'daniel', password: 'instrpass', role: 'Instructor', contactEmail: 'daniel@nhc.com' });

// students
for (let i = 1; i <= 8; i++) {
  sampleUsers.push({ id: ++nextId, name: `Student ${i}`, displayName: `Student ${i}`, username: `student${i}`, password: 'studentpass', role: 'Student', contactEmail: `student${i}@example.com` });
}

async function run() {
  try {
    await mongoose.connect(MONGO);
    console.log('Connected to MongoDB for full seeding');

    // Clear target collections
    await User.deleteMany({});
    await Course.deleteMany({});
    await Center.deleteMany({});

    // Insert centers
    const centerDocs = centers.map((name, idx) => ({ name, city: name.split(' ')[0], code: `C${300 + idx}`, active: true }));
    await Center.insertMany(centerDocs);

    // Insert courses with incremental numeric ids
    const courseDocs = courses.map((title, idx) => ({ id: 200 + idx, title, description: title, instructorIds: [], imageUrl: '', lessons: [] }));
    await Course.insertMany(courseDocs);

    // Insert users
    await User.insertMany(sampleUsers);

    fs.writeFileSync(path.join(__dirname, 'seed_full_users.json'), JSON.stringify(sampleUsers, null, 2));
    fs.writeFileSync(path.join(__dirname, 'seed_full_centers.json'), JSON.stringify(centerDocs, null, 2));
    fs.writeFileSync(path.join(__dirname, 'seed_full_courses.json'), JSON.stringify(courseDocs, null, 2));

    console.log('Full seeding complete:', courseDocs.length, 'courses,', centerDocs.length, 'centers,', sampleUsers.length, 'users');
    process.exit(0);
  } catch (err) {
    console.error('Full seeding error:', err);
    process.exit(1);
  }
}

run();
