import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dynamic creation of uploads directory
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// JSON database file config
const DB_FILE = path.join(process.cwd(), 'db.json');

interface Course {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  createdAt: string;
}

interface Video {
  id: string;
  courseId: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  createdAt: string;
}

interface Pdf {
  id: string;
  courseId: string;
  title: string;
  pdfUrl: string;
  createdAt: string;
}

interface Database {
  courses: Course[];
  videos: Video[];
  pdfs: Pdf[];
}

// Helper to load and seed DB
function loadDb(): Database {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb: Database = {
      courses: [
        {
          id: 'course-react',
          name: 'React & Vite Frontend Mastery',
          description: 'Learn the fundamentals of modern React including state management, hooks, layout animations, and building fast applications with Vite and Tailwind CSS.',
          thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=60',
          createdAt: new Date().toISOString()
        },
        {
          id: 'course-css',
          name: 'Advanced CSS & Tailwind Masterclass',
          description: 'Master flexbox, CSS Grid, responsiveness, layout flow, and building beautiful, custom-designed pages using Tailwind CSS styling rules.',
          thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60',
          createdAt: new Date().toISOString()
        }
      ],
      videos: [
        {
          id: 'video-react-1',
          courseId: 'course-react',
          title: '01. React & Vite Environment Setup',
          thumbnailUrl: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          createdAt: new Date().toISOString()
        },
        {
          id: 'video-react-2',
          courseId: 'course-react',
          title: '02. Thinking in Components and Managing State',
          thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          createdAt: new Date().toISOString()
        },
        {
          id: 'video-css-1',
          courseId: 'course-css',
          title: '01. Responsive Layout Strategy using Flex & Grid',
          thumbnailUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
          createdAt: new Date().toISOString()
        }
      ],
      pdfs: [
        {
          id: 'pdf-react-1',
          courseId: 'course-react',
          title: 'React Quick Reference Sheet & Hook Cheat Sheet',
          pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          createdAt: new Date().toISOString()
        },
        {
          id: 'pdf-css-1',
          courseId: 'course-css',
          title: 'Tailwind CSS Customization Guide & Best Practices',
          pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          createdAt: new Date().toISOString()
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDb(data: Database) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Multer storage settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB max limit
  }
});

// Admin credentials config
const ADMIN_IDENTIFIER = process.env.ADMIN_IDENTIFIER || 'shiva@shivawebstudio.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'shiva_secure_password_123';
const JWT_SECRET = process.env.JWT_SECRET || 'shiva_jwt_secret_key_change_me_in_production';

// Pre-hashed admin password at runtime start for security comparison
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(ADMIN_PASSWORD, 10);

// Authentication Middleware
function authenticateAdmin(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { identifier: string };
    if (decoded.identifier !== ADMIN_IDENTIFIER) {
      return res.status(403).json({ error: 'Forbidden: Invalid credentials' });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Token is expired or invalid' });
  }
}

// Utility to clean up old files when items are deleted
function deleteFileFromDisk(filePathUrl: string) {
  if (filePathUrl && filePathUrl.startsWith('/uploads/')) {
    const localPath = path.join(process.cwd(), filePathUrl);
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
      } catch (err) {
        console.error(`Error deleting file from disk: ${localPath}`, err);
      }
    }
  }
}

// API Routes

// Admin Login
app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Identifier and password are required' });
  }

  const matchesIdentifier = identifier.trim() === ADMIN_IDENTIFIER;
  const matchesPassword = bcrypt.compareSync(password, ADMIN_PASSWORD_HASH);

  if (matchesIdentifier && matchesPassword) {
    const token = jwt.sign({ identifier: ADMIN_IDENTIFIER }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, admin: { email: ADMIN_IDENTIFIER } });
  } else {
    return res.status(401).json({ error: 'Invalid Admin Credentials' });
  }
});

// Verify session token
app.get('/api/auth/verify', authenticateAdmin, (req, res) => {
  res.json({ success: true, admin: { email: ADMIN_IDENTIFIER } });
});

// GET statistics (for dashboard card counters)
app.get('/api/stats', authenticateAdmin, (req, res) => {
  const db = loadDb();
  res.json({
    totalCourses: db.courses.length,
    totalVideos: db.videos.length,
    totalPdfs: db.pdfs.length
  });
});

// --- COURSES CRUD ---

// Get all courses (Public)
app.get('/api/courses', (req, res) => {
  const db = loadDb();
  const coursesWithCounts = db.courses.map(course => {
    const videoCount = db.videos.filter(v => v.courseId === course.id).length;
    const pdfCount = db.pdfs.filter(p => p.courseId === course.id).length;
    return {
      ...course,
      videoCount,
      pdfCount
    };
  });
  res.json(coursesWithCounts);
});

// Get single course with details and metadata (Public)
app.get('/api/courses/:id', (req, res) => {
  const db = loadDb();
  const course = db.courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  const videos = db.videos.filter(v => v.courseId === course.id);
  const pdfs = db.pdfs.filter(p => p.courseId === course.id);
  res.json({ course, videos, pdfs });
});

// Create course (Admin only)
app.post('/api/courses', authenticateAdmin, upload.single('thumbnail'), (req, res) => {
  const { name, description } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required' });
  }

  let thumbnailUrl = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60'; // fallback Unsplash placeholder
  if (req.file) {
    thumbnailUrl = `/uploads/${req.file.filename}`;
  }

  const db = loadDb();
  const newCourse: Course = {
    id: 'course-' + Date.now(),
    name,
    description,
    thumbnailUrl,
    createdAt: new Date().toISOString()
  };

  db.courses.push(newCourse);
  saveDb(db);
  res.status(201).json(newCourse);
});

// Update course (Admin only)
app.put('/api/courses/:id', authenticateAdmin, upload.single('thumbnail'), (req, res) => {
  const { name, description } = req.body;
  const db = loadDb();
  const index = db.courses.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const updatedCourse = { ...db.courses[index] };
  if (name) updatedCourse.name = name;
  if (description) updatedCourse.description = description;
  if (req.file) {
    // delete previous file if it was a local file
    deleteFileFromDisk(updatedCourse.thumbnailUrl);
    updatedCourse.thumbnailUrl = `/uploads/${req.file.filename}`;
  }

  db.courses[index] = updatedCourse;
  saveDb(db);
  res.json(updatedCourse);
});

// Delete course (Admin only)
app.delete('/api/courses/:id', authenticateAdmin, (req, res) => {
  const db = loadDb();
  const courseIndex = db.courses.findIndex(c => c.id === req.params.id);
  if (courseIndex === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const course = db.courses[courseIndex];
  // Clean up course thumbnail
  deleteFileFromDisk(course.thumbnailUrl);

  // Clean up course videos
  const courseVideos = db.videos.filter(v => v.courseId === course.id);
  courseVideos.forEach(v => {
    deleteFileFromDisk(v.thumbnailUrl);
    deleteFileFromDisk(v.videoUrl);
  });

  // Clean up course PDFs
  const coursePdfs = db.pdfs.filter(p => p.courseId === course.id);
  coursePdfs.forEach(p => {
    deleteFileFromDisk(p.pdfUrl);
  });

  // Filter out course items
  db.courses.splice(courseIndex, 1);
  db.videos = db.videos.filter(v => v.courseId !== course.id);
  db.pdfs = db.pdfs.filter(p => p.courseId !== course.id);

  saveDb(db);
  res.json({ success: true, message: 'Course and all related lessons and materials deleted successfully' });
});


// --- VIDEOS CRUD ---

// Get videos for all courses or single course (Public)
app.get('/api/videos', (req, res) => {
  const db = loadDb();
  const { courseId } = req.query;
  if (courseId) {
    return res.json(db.videos.filter(v => v.courseId === courseId));
  }
  res.json(db.videos);
});

// Upload Video (Admin only)
app.post('/api/videos', authenticateAdmin, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), (req, res) => {
  const { title, courseId } = req.body;
  if (!title || !courseId) {
    return res.status(400).json({ error: 'Title and courseId are required' });
  }

  const db = loadDb();
  const courseExists = db.courses.some(c => c.id === courseId);
  if (!courseExists) {
    return res.status(400).json({ error: 'Selected course does not exist' });
  }

  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
  let thumbnailUrl = 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60'; // default video placeholder
  if (files && files['thumbnail'] && files['thumbnail'][0]) {
    thumbnailUrl = `/uploads/${files['thumbnail'][0].filename}`;
  }

  let videoUrl = '';
  if (files && files['video'] && files['video'][0]) {
    videoUrl = `/uploads/${files['video'][0].filename}`;
  } else {
    return res.status(400).json({ error: 'Video file is required' });
  }

  const newVideo: Video = {
    id: 'video-' + Date.now(),
    courseId,
    title,
    thumbnailUrl,
    videoUrl,
    createdAt: new Date().toISOString()
  };

  db.videos.push(newVideo);
  saveDb(db);
  res.status(201).json(newVideo);
});

// Edit Video (Admin only)
app.put('/api/videos/:id', authenticateAdmin, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), (req, res) => {
  const { title, courseId } = req.body;
  const db = loadDb();
  const index = db.videos.findIndex(v => v.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Video not found' });
  }

  const updatedVideo = { ...db.videos[index] };
  if (title) updatedVideo.title = title;
  if (courseId) {
    const courseExists = db.courses.some(c => c.id === courseId);
    if (!courseExists) {
      return res.status(400).json({ error: 'Selected course does not exist' });
    }
    updatedVideo.courseId = courseId;
  }

  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  if (files) {
    if (files['thumbnail'] && files['thumbnail'][0]) {
      deleteFileFromDisk(updatedVideo.thumbnailUrl);
      updatedVideo.thumbnailUrl = `/uploads/${files['thumbnail'][0].filename}`;
    }
    if (files['video'] && files['video'][0]) {
      deleteFileFromDisk(updatedVideo.videoUrl);
      updatedVideo.videoUrl = `/uploads/${files['video'][0].filename}`;
    }
  }

  db.videos[index] = updatedVideo;
  saveDb(db);
  res.json(updatedVideo);
});

// Delete Video (Admin only)
app.delete('/api/videos/:id', authenticateAdmin, (req, res) => {
  const db = loadDb();
  const index = db.videos.findIndex(v => v.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Video not found' });
  }

  const video = db.videos[index];
  deleteFileFromDisk(video.thumbnailUrl);
  deleteFileFromDisk(video.videoUrl);

  db.videos.splice(index, 1);
  saveDb(db);
  res.json({ success: true, message: 'Video deleted successfully' });
});


// --- PDFS CRUD ---

// Get PDFs for all courses or single course (Public)
app.get('/api/pdfs', (req, res) => {
  const db = loadDb();
  const { courseId } = req.query;
  if (courseId) {
    return res.json(db.pdfs.filter(p => p.courseId === courseId));
  }
  res.json(db.pdfs);
});

// Upload PDF (Admin only)
app.post('/api/pdfs', authenticateAdmin, upload.single('pdf'), (req, res) => {
  const { title, courseId } = req.body;
  if (!title || !courseId) {
    return res.status(400).json({ error: 'PDF name/title and courseSelection are required' });
  }

  const db = loadDb();
  const courseExists = db.courses.some(c => c.id === courseId);
  if (!courseExists) {
    return res.status(400).json({ error: 'Selected course does not exist' });
  }

  let pdfUrl = '';
  if (req.file) {
    pdfUrl = `/uploads/${req.file.filename}`;
  } else {
    return res.status(400).json({ error: 'PDF file is required' });
  }

  const newPdf: Pdf = {
    id: 'pdf-' + Date.now(),
    courseId,
    title,
    pdfUrl,
    createdAt: new Date().toISOString()
  };

  db.pdfs.push(newPdf);
  saveDb(db);
  res.status(201).json(newPdf);
});

// Edit PDF metadata or file (Admin only)
app.put('/api/pdfs/:id', authenticateAdmin, upload.single('pdf'), (req, res) => {
  const { title, courseId } = req.body;
  const db = loadDb();
  const index = db.pdfs.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'PDF not found' });
  }

  const updatedPdf = { ...db.pdfs[index] };
  if (title) updatedPdf.title = title;
  if (courseId) {
    const courseExists = db.courses.some(c => c.id === courseId);
    if (!courseExists) {
      return res.status(400).json({ error: 'Selected course does not exist' });
    }
    updatedPdf.courseId = courseId;
  }

  if (req.file) {
    deleteFileFromDisk(updatedPdf.pdfUrl);
    updatedPdf.pdfUrl = `/uploads/${req.file.filename}`;
  }

  db.pdfs[index] = updatedPdf;
  saveDb(db);
  res.json(updatedPdf);
});

// Delete PDF (Admin only)
app.delete('/api/pdfs/:id', authenticateAdmin, (req, res) => {
  const db = loadDb();
  const index = db.pdfs.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'PDF not found' });
  }

  const pdf = db.pdfs[index];
  deleteFileFromDisk(pdf.pdfUrl);

  db.pdfs.splice(index, 1);
  saveDb(db);
  res.json({ success: true, message: 'PDF deleted successfully' });
});


// Start backend server setup and load initial DB config
loadDb();

// Vite Middleware Integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShivaWebStudio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
