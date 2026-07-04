import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Course, Center } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGO = 'mongodb://127.0.0.1:27017/smartlms';

const centers = [
  'Festac','Ikorodu','Egbeda','Lekki','Ikeja','Akoka','Surulere','Abuja','Ibadan','Abeokuta','Ogbomoso','Akure','Ado-Ekiti','Port Harcourt'
].map((n, i) => ({ name: n, city: n, code: `C${100 + i}`, active: true }));

const courses = [
  { id: 101, title: 'Data Analytics', description: 'Intro to data analysis using Excel and SQL', instructorIds: [], imageUrl: '', lessons: [] },
  { id: 102, title: 'Full Stack Web Development', description: 'HTML, CSS, JS, Node, React', instructorIds: [], imageUrl: '', lessons: [] },
  { id: 103, title: 'Graphic Design', description: 'Adobe Suite and UI principles', instructorIds: [], imageUrl: '', lessons: [] },
  { id: 104, title: 'Digital Marketing', description: 'SEO, SEM and social media marketing', instructorIds: [], imageUrl: '', lessons: [] },
  { id: 105, title: 'Mobile App Development', description: 'React Native and Flutter basics', instructorIds: [], imageUrl: '', lessons: [] }
];

async function run() {
  try {
    await mongoose.connect(MONGO);
    console.log('Connected to MongoDB for seeding');

    await Course.deleteMany({});
    await Center.deleteMany({});

    await Course.insertMany(courses);
    await Center.insertMany(centers);

    fs.writeFileSync(path.join(__dirname, 'seed-centers.json'), JSON.stringify(centers, null, 2));
    fs.writeFileSync(path.join(__dirname, 'seed-courses.json'), JSON.stringify(courses, null, 2));

    console.log('Seeding complete: inserted', courses.length, 'courses and', centers.length, 'centers');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

run();
