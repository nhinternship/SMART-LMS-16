
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Note: In ES Modules, we must include the file extension .js
import { User, Course, Progress, ChatSession, WeeklyLog, Feedback, ClassSession, Center } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

// Middleware - Enable CORS for all origins to prevent connection blocks
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(bodyParser.json({ limit: '50mb' }));

// --- Request Logger Middleware ---
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] 📡 ${req.method} ${req.url}`);
    if (req.method === 'POST' || req.method === 'PUT') {
        const bodyPreview = JSON.stringify(req.body).substring(0, 100);
        console.log(`   📦 Data: ${bodyPreview}${bodyPreview.length > 100 ? '...' : ''}`);
    }
    next();
});

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/smartlms')
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- Routes ---

app.get('/api/init', async (req, res) => {
    try {
        const [users, courses, progress, chats, weeklyLogs, classes] = await Promise.all([
            User.find(),
            Course.find(),
            Progress.find(),
            ChatSession.find(),
            WeeklyLog.find(),
            ClassSession.find()
        ]);
        res.json({ users, courses, progress, chats, weeklyLogs, classes });
    } catch (err) {
        console.error("Error in /api/init:", err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/seed', async (req, res) => {
    try {
        console.log("Seeding database...");
        const { users, courses, progress, classes } = req.body;
        const { centers } = req.body;
        
        // 1. Clear existing data
        await User.deleteMany({});
        await Course.deleteMany({});
        await Progress.deleteMany({});
        await ClassSession.deleteMany({});
        await Center.deleteMany({});

        // 2. Insert new data
        if (users && users.length > 0) await User.insertMany(users);
        if (courses && courses.length > 0) await Course.insertMany(courses);
        if (classes && classes.length > 0) await ClassSession.insertMany(classes);
        if (centers && centers.length > 0) await Center.insertMany(centers);
        if (progress && progress.length > 0) await Progress.insertMany(progress);

        // 3. GENERATE JSON FILES FOR MONGO COMPASS IMPORT
        // This answers your request to "import complete backend as json"
        try {
            if (users) fs.writeFileSync(path.join(__dirname, 'users.json'), JSON.stringify(users, null, 2));
            if (courses) fs.writeFileSync(path.join(__dirname, 'courses.json'), JSON.stringify(courses, null, 2));
            if (classes) fs.writeFileSync(path.join(__dirname, 'classes.json'), JSON.stringify(classes, null, 2));
            if (progress) fs.writeFileSync(path.join(__dirname, 'progress.json'), JSON.stringify(progress, null, 2));
            if (centers) fs.writeFileSync(path.join(__dirname, 'centers.json'), JSON.stringify(centers, null, 2));
            console.log("📂 JSON Backup files created in /server directory (users.json, courses.json, classes.json, progress.json)");
        } catch (fileErr) {
            console.error("Error writing backup files:", fileErr);
        }

        console.log("Database seeded successfully.");
        res.json({ success: true, message: "Database seeded and JSON backups created" });
    } catch (err) {
        if (err.code === 11000) {
            console.log("⚠️ Concurrency detected during seeding. Treating as success.");
            return res.json({ success: true, message: "Database seeded (concurrently)" });
        }
        console.error("Seeding error:", err);
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
});

app.post('/api/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.json(newUser);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const updated = await User.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        await User.findOneAndDelete({ id: req.params.id });
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/courses', async (req, res) => {
    const courses = await Course.find();
    res.json(courses);
});

app.get('/api/centers', async (req, res) => {
    try {
        const centers = await Center.find();
        res.json(centers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/courses', async (req, res) => {
    try {
        const newCourse = new Course(req.body);
        await newCourse.save();
        res.json(newCourse);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/courses/:id', async (req, res) => {
    try {
        const updated = await Course.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/classes/:id/register', async (req, res) => {
    try {
        const classId = parseInt(req.params.id, 10);
        const { studentId } = req.body;
        if (studentId == null) return res.status(400).json({ error: 'studentId is required' });

        const classSession = await ClassSession.findOne({ id: classId });
        if (!classSession) return res.status(404).json({ error: 'Class not found' });

        if (!classSession.registeredStudentIds.includes(studentId)) {
            classSession.registeredStudentIds.push(studentId);
            await classSession.save();
        }

        const updatedUser = await User.findOne({ id: studentId });
        if (updatedUser && !updatedUser.enrolledCourseIds.includes(classSession.courseId)) {
            updatedUser.enrolledCourseIds.push(classSession.courseId);
            await updatedUser.save();
        }

        res.json(classSession);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/courses/:id', async (req, res) => {
    try {
        await Course.findOneAndDelete({ id: req.params.id });
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/progress', async (req, res) => {
    const progress = await Progress.find();
    res.json(progress);
});

app.post('/api/progress', async (req, res) => {
    try {
        const { userId, courseId } = req.body;
        const updated = await Progress.findOneAndUpdate(
            { userId, courseId }, 
            req.body, 
            { new: true, upsert: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/chats', async (req, res) => {
    const chats = await ChatSession.find();
    res.json(chats);
});

app.get('/api/weeklylogs', async (req, res) => {
    const weeklyLogs = await WeeklyLog.find();
    res.json(weeklyLogs);
});

app.get('/api/classes', async (req, res) => {
    try {
        const classes = await ClassSession.find();
        res.json(classes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/classes', async (req, res) => {
    try {
        const payload = req.body;
        if (!payload) return res.status(400).json({ error: 'Missing payload' });

        const requiredFields = ['className', 'startDate', 'courseId', 'courseName', 'classRoom', 'center', 'instructorId', 'instructorName', 'weekType', 'duration', 'timeOfDay'];
        const missing = requiredFields.filter(field => payload[field] === undefined || payload[field] === null || payload[field] === '');
        if (missing.length) return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });

        const newClass = new ClassSession({
            id: payload.id || Date.now(),
            className: payload.className,
            startDate: payload.startDate,
            courseId: payload.courseId,
            courseName: payload.courseName,
            classRoom: payload.classRoom,
            center: payload.center,
            instructorId: payload.instructorId,
            instructorName: payload.instructorName,
            weekType: payload.weekType,
            duration: payload.duration,
            timeOfDay: payload.timeOfDay,
            registeredStudentIds: payload.registeredStudentIds || []
        });

        await newClass.save();
        res.json(newClass);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Feedback endpoints
app.get('/api/feedback', async (req, res) => {
    try {
        const feedback = await Feedback.find();
        res.json(feedback);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/feedback', async (req, res) => {
    try {
        const payload = req.body;
        if (!payload) return res.status(400).json({ error: 'Missing payload' });

        // Validate core required fields for New Horizons form
        const requiredSurveyFields = ['courseName', 'center', 'weekNumber', 'raw.pace', 'raw.clarity', 'raw.keepUp', 'raw.overallSatisfaction', 'raw.confidence'];
        const missing = [];
        for (const f of requiredSurveyFields) {
            const parts = f.split('.');
            let val = payload;
            for (const p of parts) {
                if (val && Object.prototype.hasOwnProperty.call(val, p)) {
                    val = val[p];
                } else {
                    val = undefined; break;
                }
            }
            if (val === undefined || val === null || (typeof val === 'string' && String(val).trim() === '')) missing.push(f);
        }
        if (missing.length) return res.status(400).json({ error: 'Missing required survey fields', missing });

        const fb = new Feedback({
            id: payload.id || Date.now().toString(),
            studentName: payload.studentName || payload.raw?.studentName || '',
            courseName: payload.courseName || payload.raw?.courseName || '',
            center: payload.center || payload.raw?.center || '',
            weekNumber: payload.weekNumber || (payload.raw && payload.raw.weekNumber) || null,
            hoursSpent: payload.hoursSpent || payload.raw?.hoursSpent || 0,
            highlights: payload.highlights || payload.raw?.highlights || payload.raw?.additionalComments || '',
            challenges: payload.challenges || payload.raw?.issueDescription || '',
            improvements: payload.improvements || payload.raw?.improvements || payload.raw?.additionalComments || '',
            submittedAt: payload.submittedAt || new Date().toISOString(),
            raw: payload.raw || payload
        });

        await fb.save();
        res.json({ success: true, feedback: fb });
    } catch (err) {
        console.error('Feedback error:', err);
        res.status(400).json({ error: err.message });
    }
});


// Feedback summary: aggregated by week or month, optionally filtered by course or center
app.get('/api/feedback/summary', async (req, res) => {
    try {
        const { groupBy = 'week', course, center, start, end } = req.query;

        // Build match filter
        const match = {};
        if (course) match.courseName = course;
        if (center) match.center = center;
        if (start || end) {
            match.submittedAt = {};
            if (start) match.submittedAt.$gte = new Date(start).toISOString();
            if (end) match.submittedAt.$lte = new Date(end).toISOString();
        }

        // Projection to extract numeric ratings from raw fields when present
        const pipeline = [
            { $match: match },
            { $addFields: {
                date: { $toDate: '$submittedAt' },
                paceNum: { $toDouble: { $ifNull: ['$raw.pace', '$raw.pace'] } },
                clarityNum: { $toDouble: { $ifNull: ['$raw.clarity', '$raw.clarity'] } },
                keepUpNum: { $toDouble: { $ifNull: ['$raw.keepUp', '$raw.keepUp'] } },
                overallNum: { $toDouble: { $ifNull: ['$raw.overallSatisfaction', '$raw.overallSatisfaction'] } },
                confidenceNum: { $toDouble: { $ifNull: ['$raw.confidence', '$raw.confidence'] } }
            }},
            { $addFields: {
                period: groupBy === 'month' ? { $dateToString: { format: '%Y-%m', date: '$date' } } : { $dateToString: { format: '%G-W%V', date: '$date' } }
            }},
            { $group: {
                _id: { period: '$period', course: '$courseName', center: '$center' },
                count: { $sum: 1 },
                avgPace: { $avg: '$paceNum' },
                avgClarity: { $avg: '$clarityNum' },
                avgKeepUp: { $avg: '$keepUpNum' },
                avgOverall: { $avg: '$overallNum' },
                avgConfidence: { $avg: '$confidenceNum' }
            }},
            { $project: {
                _id: 0,
                period: '$_id.period',
                course: '$_id.course',
                center: '$_id.center',
                count: 1,
                avgPace: { $round: ['$avgPace', 2] },
                avgClarity: { $round: ['$avgClarity', 2] },
                avgKeepUp: { $round: ['$avgKeepUp', 2] },
                avgOverall: { $round: ['$avgOverall', 2] },
                avgConfidence: { $round: ['$avgConfidence', 2] }
            }},
            { $sort: { period: 1, course: 1, center: 1 } }
        ];

        const summary = await Feedback.aggregate(pipeline).allowDiskUse(true);
        res.json({ summary });
    } catch (err) {
        console.error('Summary error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/weeklylogs', async (req, res) => {
    try {
        const { courseId, weekNumber, hoursLogged } = req.body;
        if (courseId == null || weekNumber == null || hoursLogged == null) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const existing = await WeeklyLog.findOne({ courseId, weekNumber });
        if (existing) {
            return res.status(409).json({ error: 'Duplicate weekly log for this course and week' });
        }

        const log = new WeeklyLog({
            ...req.body,
            id: req.body.id || Date.now().toString(),
            submittedAt: req.body.submittedAt || new Date().toISOString()
        });

        await log.save();
        res.json(log);
    } catch (err) {
        console.error('WeeklyLog error:', err);
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/chats', async (req, res) => {
    try {
        const { id } = req.body;
        const updated = await ChatSession.findOneAndUpdate(
            { id }, 
            req.body, 
            { new: true, upsert: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
