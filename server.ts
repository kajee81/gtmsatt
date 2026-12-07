import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '15mb' }));

// CORS & offline headers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Centralized persistent JSON database file
const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'school_db.json');

// Default initial data
const defaultData = {
  schoolInfo: {
    nameTamil: 'கிளி/பரந்தன் அ.த.க பாடசாலை',
    nameEnglish: 'Kn/Paranthan G.T.M School',
    shortName: 'கிளி/பரந்தன் அ.த.க பாடசாலை',
    censusNumber: '10063',
    since: '1925',
    motto: 'யாவர்க்கும் கல்வி',
    division: 'கண்டாவளைக் கோட்டம்',
    zone: 'கிளிநொச்சி வடக்கு வலயம்',
    gsDivision: 'KN/44 பரந்தன்',
    phone: '0775269373',
    address: 'பரந்தன், கிளிநொச்சி, இலங்கை',
    principalName: 'M. KAJEEPAN (அதிபர்)',
    academicYear: '2026',
  },
  students: [],
  teachers: [
    {
      id: 't-1790775350487-64qq',
      name: 'திருமதி.வி.ஆனந்தகுமார்',
      gradeAssigned: 'தரம் 1',
      phone: '074 048 4198',
      subject: 'ஆரம்பப்பிரிவு',
    },
    {
      id: 't-1790775483151-4zfc',
      name: 'திருமதி.ரா.நவரட்ணம்',
      gradeAssigned: 'தரம் 3',
      phone: '074 156 4736',
      subject: 'ஆரம்பப்பிரிவு',
    },
    {
      id: 't-1790775580378-63b3',
      name: 'திருமதி.ஸ்ரீ.இன்பராஜன்',
      gradeAssigned: 'தரம் 4',
      phone: '076 984 4447',
      subject: 'ஆரம்பப்பிரிவு',
    },
    {
      id: 't-1790775657507-cxdn',
      name: 'திருமதி.ரா.நவரட்ணம்',
      gradeAssigned: 'தரம் 5',
      phone: '074 156 4736',
      subject: 'ஆரம்பப்பிரிவு',
    },
  ],
  gsDivisions: [
    {
      id: 'gs-1790775839558-y8pu',
      code: 'KN/44',
      name: 'பெரியபரந்தன்',
      zone: 'கண்டாவளை',
      officerName: 'திரு.அஜித்குமார்',
      officerPhone: '0773578121',
    },
    {
      id: 'gs-1790775893305-11mu',
      code: 'KN/32',
      name: 'உருத்திரபுரம் வடக்கு',
      zone: 'கண்டாவளை',
      officerName: 'திரு.சுகந்தன்',
      officerPhone: '0771300054',
    },
  ],
  attendanceRecords: [],
  lastUpdated: new Date().toISOString(),
};

// Helper to load db
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return { ...defaultData, ...JSON.parse(content) };
    }
  } catch (err) {
    console.error('Error reading database file:', err);
  }
  return defaultData;
}

// Helper to save db
function saveDatabase(data: any) {
  try {
    data.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing database file:', err);
    return false;
  }
}

// Initialize db file if not exists
if (!fs.existsSync(DB_FILE)) {
  saveDatabase(defaultData);
}

// ---------------- API ENDPOINTS ----------------

// Get entire database state (for initial sync or polling)
app.get('/api/data', (req, res) => {
  const db = loadDatabase();
  res.json(db);
});

// Update school info
app.post('/api/school-info', (req, res) => {
  const db = loadDatabase();
  db.schoolInfo = { ...db.schoolInfo, ...req.body };
  saveDatabase(db);
  res.json({ success: true, schoolInfo: db.schoolInfo });
});

// Submit / update attendance records (Used by teachers from mobile and principal from desktop)
app.post('/api/attendance', (req, res) => {
  const db = loadDatabase();
  const newRecords: any[] = Array.isArray(req.body) ? req.body : [req.body];

  // Merge or update existing records for the same student and date
  const recordsMap = new Map();
  db.attendanceRecords.forEach((rec: any) => {
    recordsMap.set(`${rec.date}_${rec.studentId}`, rec);
  });

  newRecords.forEach((rec: any) => {
    recordsMap.set(`${rec.date}_${rec.studentId}`, {
      ...rec,
      updatedAt: new Date().toISOString(),
    });
  });

  db.attendanceRecords = Array.from(recordsMap.values());
  saveDatabase(db);

  res.json({
    success: true,
    totalRecords: db.attendanceRecords.length,
    updatedAt: db.lastUpdated,
  });
});

// Update students list
app.post('/api/students', (req, res) => {
  const db = loadDatabase();
  if (Array.isArray(req.body)) {
    db.students = req.body;
  } else if (req.body.id) {
    const idx = db.students.findIndex((s: any) => s.id === req.body.id);
    if (idx >= 0) {
      db.students[idx] = req.body;
    } else {
      db.students.unshift(req.body);
    }
  }
  saveDatabase(db);
  res.json({ success: true, students: db.students });
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
  const db = loadDatabase();
  db.students = db.students.filter((s: any) => s.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true, students: db.students });
});

// Update teachers list
app.post('/api/teachers', (req, res) => {
  const db = loadDatabase();
  if (Array.isArray(req.body)) {
    db.teachers = req.body;
  } else if (req.body.id) {
    const idx = db.teachers.findIndex((t: any) => t.id === req.body.id);
    if (idx >= 0) {
      db.teachers[idx] = req.body;
    } else {
      db.teachers.push(req.body);
    }
  }
  saveDatabase(db);
  res.json({ success: true, teachers: db.teachers });
});

// Delete teacher
app.delete('/api/teachers/:id', (req, res) => {
  const db = loadDatabase();
  db.teachers = db.teachers.filter((t: any) => t.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true, teachers: db.teachers });
});

// Update GS divisions list
app.post('/api/gs-divisions', (req, res) => {
  const db = loadDatabase();
  if (Array.isArray(req.body)) {
    db.gsDivisions = req.body;
  } else if (req.body.id) {
    const idx = db.gsDivisions.findIndex((g: any) => g.id === req.body.id);
    if (idx >= 0) {
      db.gsDivisions[idx] = req.body;
    } else {
      db.gsDivisions.push(req.body);
    }
  }
  saveDatabase(db);
  res.json({ success: true, gsDivisions: db.gsDivisions });
});

// Delete GS division
app.delete('/api/gs-divisions/:id', (req, res) => {
  const db = loadDatabase();
  db.gsDivisions = db.gsDivisions.filter((g: any) => g.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true, gsDivisions: db.gsDivisions });
});

// Full database sync / restore
app.post('/api/sync', (req, res) => {
  const incoming = req.body;
  if (!incoming) {
    return res.status(400).json({ error: 'No data provided' });
  }

  const db = loadDatabase();
  if (incoming.schoolInfo) db.schoolInfo = { ...db.schoolInfo, ...incoming.schoolInfo };
  if (Array.isArray(incoming.students)) db.students = incoming.students;
  if (Array.isArray(incoming.teachers)) db.teachers = incoming.teachers;
  if (Array.isArray(incoming.gsDivisions)) db.gsDivisions = incoming.gsDivisions;
  if (Array.isArray(incoming.attendanceRecords)) {
    const map = new Map();
    db.attendanceRecords.forEach((r: any) => map.set(`${r.date}_${r.studentId}`, r));
    incoming.attendanceRecords.forEach((r: any) => map.set(`${r.date}_${r.studentId}`, r));
    db.attendanceRecords = Array.from(map.values());
  }

  saveDatabase(db);
  res.json({ success: true, db });
});

// Today's summary status across classes (for Principal's Live Overview)
app.get('/api/today-summary', (req, res) => {
  const db = loadDatabase();
  const today = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const grades = [
    'தரம் 1',
    'தரம் 2',
    'தரம் 3',
    'தரம் 4',
    'தரம் 5',
    'தரம் 6',
    'தரம் 7',
    'தரம் 8',
    'தரம் 9',
  ];

  const gradeSummaries = grades.map((grade) => {
    const classStudents = db.students.filter((s: any) => s.active && s.grade === grade);
    const assignedTeacher = db.teachers.find((t: any) => t.gradeAssigned === grade);

    const classRecords = db.attendanceRecords.filter(
      (r: any) => r.date === today && r.grade === grade
    );

    const presentCount = classRecords.filter((r: any) => r.status === 'present').length;
    const absentCount = classRecords.filter((r: any) => r.status === 'absent').length;
    const lateCount = classRecords.filter((r: any) => r.status === 'late').length;

    const isSubmitted = classRecords.length > 0 && classRecords.length >= classStudents.length;

    return {
      grade,
      teacherName: assignedTeacher?.name || 'ஒதுக்கப்படவில்லை',
      teacherPhone: assignedTeacher?.phone || '',
      totalStudents: classStudents.length,
      presentCount,
      absentCount,
      lateCount,
      isSubmitted,
      percentage:
        classStudents.length > 0
          ? Math.round(((presentCount + lateCount) / classStudents.length) * 100)
          : 0,
      lastUpdated: classRecords[0]?.updatedAt || null,
    };
  });

  res.json({
    date: today,
    lastUpdated: db.lastUpdated,
    grades: gradeSummaries,
    totalStudents: db.students.filter((s: any) => s.active).length,
  });
});

// ---------------- VITE / STATIC SERVING ----------------

async function startServer() {
  if (isProduction) {
    app.use(express.static(path.resolve(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} (isProduction: ${isProduction})`);
  });
}

startServer();
