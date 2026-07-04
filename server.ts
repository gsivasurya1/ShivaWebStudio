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

import { MongoClient } from 'mongodb';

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

const INITIAL_SEED_DATA: Database = {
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

// MongoDB Driver Initialization
let mongoClient: MongoClient | null = null;
let isMongoConnected = false;
const MONGODB_URI = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';

if (MONGODB_URI && MONGODB_URI !== '""' && MONGODB_URI !== "''") {
  console.log('Found MONGODB_URI in environment. Connecting to MongoDB Atlas...');
  mongoClient = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 3000,
    connectTimeoutMS: 3000
  });
} else {
  console.warn('⚠️ MONGODB_URI environment variable is missing or empty. Running in local fallback mode with db.json.');
}

async function getDbConnection() {
  if (!mongoClient) return null;
  try {
    if (!isMongoConnected) {
      await mongoClient.connect();
      isMongoConnected = true;
      console.log('🔌 Successfully connected to MongoDB Atlas database!');
      await seedMongoDb();
    }
    return mongoClient.db();
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB Atlas, falling back to local database:', err);
    return null;
  }
}

async function seedMongoDb() {
  if (!mongoClient) return;
  const db = mongoClient.db();
  
  const coursesCount = await db.collection('courses').countDocuments();
  if (coursesCount === 0) {
    console.log('🌱 Seeding courses collection in MongoDB Atlas...');
    await db.collection('courses').insertMany(INITIAL_SEED_DATA.courses);
  }
  
  const videosCount = await db.collection('videos').countDocuments();
  if (videosCount === 0) {
    console.log('🌱 Seeding videos collection in MongoDB Atlas...');
    await db.collection('videos').insertMany(INITIAL_SEED_DATA.videos);
  }
  
  const pdfsCount = await db.collection('pdfs').countDocuments();
  if (pdfsCount === 0) {
    console.log('🌱 Seeding pdfs collection in MongoDB Atlas...');
    await db.collection('pdfs').insertMany(INITIAL_SEED_DATA.pdfs);
  }
}

// Local db.json Fallback implementation
function loadLocalDb(): Database {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_SEED_DATA, null, 2), 'utf-8');
    return INITIAL_SEED_DATA;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (err) {
    console.error('Failed to load local db.json. Re-creating with seed data:', err);
    return INITIAL_SEED_DATA;
  }
}

function saveLocalDb(data: Database) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// --- ASYNC DATA ACCESS MODULE ---

async function getCourses(): Promise<Course[]> {
  const db = await getDbConnection();
  if (db) {
    return await db.collection<Course>('courses').find({}).toArray();
  }
  return loadLocalDb().courses;
}

async function getCourseById(id: string): Promise<Course | null> {
  const db = await getDbConnection();
  if (db) {
    return await db.collection<Course>('courses').findOne({ id });
  }
  return loadLocalDb().courses.find(c => c.id === id) || null;
}

async function createCourse(course: Course): Promise<Course> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Course>('courses').insertOne(course);
    return course;
  }
  const local = loadLocalDb();
  local.courses.push(course);
  saveLocalDb(local);
  return course;
}

async function updateCourse(id: string, updates: Partial<Course>): Promise<Course | null> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Course>('courses').updateOne({ id }, { $set: updates });
    return await db.collection<Course>('courses').findOne({ id });
  }
  const local = loadLocalDb();
  const index = local.courses.findIndex(c => c.id === id);
  if (index === -1) return null;
  local.courses[index] = { ...local.courses[index], ...updates };
  saveLocalDb(local);
  return local.courses[index];
}

async function deleteCourse(id: string): Promise<{ success: boolean; videosDeleted: Video[]; pdfsDeleted: Pdf[] }> {
  const db = await getDbConnection();
  if (db) {
    const videosDeleted = await db.collection<Video>('videos').find({ courseId: id }).toArray();
    const pdfsDeleted = await db.collection<Pdf>('pdfs').find({ courseId: id }).toArray();
    await db.collection<Course>('courses').deleteOne({ id });
    await db.collection<Video>('videos').deleteMany({ courseId: id });
    await db.collection<Pdf>('pdfs').deleteMany({ courseId: id });
    return { success: true, videosDeleted, pdfsDeleted };
  }
  const local = loadLocalDb();
  const courseIndex = local.courses.findIndex(c => c.id === id);
  if (courseIndex === -1) {
    return { success: false, videosDeleted: [], pdfsDeleted: [] };
  }
  const videosDeleted = local.videos.filter(v => v.courseId === id);
  const pdfsDeleted = local.pdfs.filter(p => p.courseId === id);
  local.courses.splice(courseIndex, 1);
  local.videos = local.videos.filter(v => v.courseId !== id);
  local.pdfs = local.pdfs.filter(p => p.courseId !== id);
  saveLocalDb(local);
  return { success: true, videosDeleted, pdfsDeleted };
}

async function getVideos(courseId?: string): Promise<Video[]> {
  const db = await getDbConnection();
  if (db) {
    const query = courseId ? { courseId } : {};
    return await db.collection<Video>('videos').find(query).toArray();
  }
  const local = loadLocalDb();
  if (courseId) {
    return local.videos.filter(v => v.courseId === courseId);
  }
  return local.videos;
}

async function getVideoById(id: string): Promise<Video | null> {
  const db = await getDbConnection();
  if (db) {
    return await db.collection<Video>('videos').findOne({ id });
  }
  return loadLocalDb().videos.find(v => v.id === id) || null;
}

async function createVideo(video: Video): Promise<Video> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Video>('videos').insertOne(video);
    return video;
  }
  const local = loadLocalDb();
  local.videos.push(video);
  saveLocalDb(local);
  return video;
}

async function updateVideo(id: string, updates: Partial<Video>): Promise<Video | null> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Video>('videos').updateOne({ id }, { $set: updates });
    return await db.collection<Video>('videos').findOne({ id });
  }
  const local = loadLocalDb();
  const index = local.videos.findIndex(v => v.id === id);
  if (index === -1) return null;
  local.videos[index] = { ...local.videos[index], ...updates };
  saveLocalDb(local);
  return local.videos[index];
}

async function deleteVideo(id: string): Promise<boolean> {
  const db = await getDbConnection();
  if (db) {
    const result = await db.collection<Video>('videos').deleteOne({ id });
    return result.deletedCount > 0;
  }
  const local = loadLocalDb();
  const index = local.videos.findIndex(v => v.id === id);
  if (index === -1) return false;
  local.videos.splice(index, 1);
  saveLocalDb(local);
  return true;
}

async function getPdfs(courseId?: string): Promise<Pdf[]> {
  const db = await getDbConnection();
  if (db) {
    const query = courseId ? { courseId } : {};
    return await db.collection<Pdf>('pdfs').find(query).toArray();
  }
  const local = loadLocalDb();
  if (courseId) {
    return local.pdfs.filter(p => p.courseId === courseId);
  }
  return local.pdfs;
}

async function getPdfById(id: string): Promise<Pdf | null> {
  const db = await getDbConnection();
  if (db) {
    return await db.collection<Pdf>('pdfs').findOne({ id });
  }
  return loadLocalDb().pdfs.find(p => p.id === id) || null;
}

async function createPdf(pdf: Pdf): Promise<Pdf> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Pdf>('pdfs').insertOne(pdf);
    return pdf;
  }
  const local = loadLocalDb();
  local.pdfs.push(pdf);
  saveLocalDb(local);
  return pdf;
}

async function updatePdf(id: string, updates: Partial<Pdf>): Promise<Pdf | null> {
  const db = await getDbConnection();
  if (db) {
    await db.collection<Pdf>('pdfs').updateOne({ id }, { $set: updates });
    return await db.collection<Pdf>('pdfs').findOne({ id });
  }
  const local = loadLocalDb();
  const index = local.pdfs.findIndex(p => p.id === id);
  if (index === -1) return null;
  local.pdfs[index] = { ...local.pdfs[index], ...updates };
  saveLocalDb(local);
  return local.pdfs[index];
}

async function deletePdf(id: string): Promise<boolean> {
  const db = await getDbConnection();
  if (db) {
    const result = await db.collection<Pdf>('pdfs').deleteOne({ id });
    return result.deletedCount > 0;
  }
  const local = loadLocalDb();
  const index = local.pdfs.findIndex(p => p.id === id);
  if (index === -1) return false;
  local.pdfs.splice(index, 1);
  saveLocalDb(local);
  return true;
}

async function getStatsApi() {
  const db = await getDbConnection();
  const rawUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';
  const uriProvided = !!rawUri && rawUri !== '""' && rawUri !== "''";
  if (db) {
    const totalCourses = await db.collection('courses').countDocuments();
    const totalVideos = await db.collection('videos').countDocuments();
    const totalPdfs = await db.collection('pdfs').countDocuments();
    return {
      totalCourses,
      totalVideos,
      totalPdfs,
      dbType: 'mongodb',
      dbStatus: 'connected',
      mongoUriProvided: uriProvided
    };
  }
  const local = loadLocalDb();
  return {
    totalCourses: local.courses.length,
    totalVideos: local.videos.length,
    totalPdfs: local.pdfs.length,
    dbType: 'json',
    dbStatus: uriProvided ? 'disconnected' : 'fallback',
    mongoUriProvided: uriProvided
  };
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

// GET database connection status (Public)
app.get('/api/db-status', async (req, res) => {
  try {
    const db = await getDbConnection();
    const rawUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';
    const uriProvided = !!rawUri && rawUri !== '""' && rawUri !== "''";
    if (db) {
      res.json({
        dbType: 'mongodb',
        dbStatus: 'connected',
        mongoUriProvided: uriProvided,
        message: 'Successfully connected to MongoDB Atlas cluster!'
      });
    } else {
      res.json({
        dbType: 'json',
        dbStatus: uriProvided ? 'disconnected' : 'fallback',
        mongoUriProvided: uriProvided,
        message: uriProvided 
          ? 'Failed to connect to MongoDB Atlas. Safely utilizing local db.json database fallback.' 
          : 'MONGODB_URI is missing. Safely utilizing local db.json database fallback.'
      });
    }
  } catch (err) {
    console.error('Error in /api/db-status:', err);
    res.status(500).json({ error: 'Failed to retrieve database status' });
  }
});

// GET statistics (for dashboard card counters)
app.get('/api/stats', authenticateAdmin, async (req, res) => {
  try {
    const stats = await getStatsApi();
    res.json(stats);
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

// --- COURSES CRUD ---

// Get all courses (Public)
app.get('/api/courses', async (req, res) => {
  try {
    const allCourses = await getCourses();
    const allVideos = await getVideos();
    const allPdfs = await getPdfs();
    
    const coursesWithCounts = allCourses.map(course => {
      const videoCount = allVideos.filter(v => v.courseId === course.id).length;
      const pdfCount = allPdfs.filter(p => p.courseId === course.id).length;
      return {
        ...course,
        videoCount,
        pdfCount
      };
    });
    res.json(coursesWithCounts);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ error: 'Failed to retrieve courses' });
  }
});

// Get single course with details and metadata (Public)
app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const videos = await getVideos(course.id);
    const pdfs = await getPdfs(course.id);
    res.json({ course, videos, pdfs });
  } catch (err) {
    console.error('Error fetching course details:', err);
    res.status(500).json({ error: 'Failed to retrieve course details' });
  }
});

// Create course (Admin only)
app.post('/api/courses', authenticateAdmin, upload.single('thumbnail'), async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    let thumbnailUrl = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60'; // fallback Unsplash placeholder
    if (req.file) {
      thumbnailUrl = `/uploads/${req.file.filename}`;
    }

    const newCourse: Course = {
      id: 'course-' + Date.now(),
      name,
      description,
      thumbnailUrl,
      createdAt: new Date().toISOString()
    };

    await createCourse(newCourse);
    res.status(201).json(newCourse);
  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update course (Admin only)
app.put('/api/courses/:id', authenticateAdmin, upload.single('thumbnail'), async (req, res) => {
  try {
    const { name, description } = req.body;
    const course = await getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const updates: Partial<Course> = {};
    if (name) updates.name = name;
    if (description) updates.description = description;
    if (req.file) {
      deleteFileFromDisk(course.thumbnailUrl);
      updates.thumbnailUrl = `/uploads/${req.file.filename}`;
    }

    const updated = await updateCourse(req.params.id, updates);
    res.json(updated);
  } catch (err) {
    console.error('Error updating course:', err);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete course (Admin only)
app.delete('/api/courses/:id', authenticateAdmin, async (req, res) => {
  try {
    const course = await getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    deleteFileFromDisk(course.thumbnailUrl);

    const result = await deleteCourse(req.params.id);
    if (!result.success) {
      return res.status(404).json({ error: 'Course not found' });
    }

    result.videosDeleted.forEach(v => {
      deleteFileFromDisk(v.thumbnailUrl);
      deleteFileFromDisk(v.videoUrl);
    });

    result.pdfsDeleted.forEach(p => {
      deleteFileFromDisk(p.pdfUrl);
    });

    res.json({ success: true, message: 'Course and all related lessons and materials deleted successfully' });
  } catch (err) {
    console.error('Error deleting course:', err);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});


// --- VIDEOS CRUD ---

// Get videos for all courses or single course (Public)
app.get('/api/videos', async (req, res) => {
  try {
    const { courseId } = req.query;
    const videos = await getVideos(courseId ? String(courseId) : undefined);
    res.json(videos);
  } catch (err) {
    console.error('Error fetching videos:', err);
    res.status(500).json({ error: 'Failed to retrieve videos' });
  }
});

// Upload Video (Admin only)
app.post('/api/videos', authenticateAdmin, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, courseId } = req.body;
    if (!title || !courseId) {
      return res.status(400).json({ error: 'Title and courseId are required' });
    }

    const course = await getCourseById(courseId);
    if (!course) {
      return res.status(400).json({ error: 'Selected course does not exist' });
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    let thumbnailUrl = 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60';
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

    await createVideo(newVideo);
    res.status(201).json(newVideo);
  } catch (err) {
    console.error('Error uploading video:', err);
    res.status(500).json({ error: 'Failed to upload video' });
  }
});

// Edit Video (Admin only)
app.put('/api/videos/:id', authenticateAdmin, upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, courseId } = req.body;
    const video = await getVideoById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const updates: Partial<Video> = {};
    if (title) updates.title = title;
    if (courseId) {
      const course = await getCourseById(courseId);
      if (!course) {
        return res.status(400).json({ error: 'Selected course does not exist' });
      }
      updates.courseId = courseId;
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    if (files) {
      if (files['thumbnail'] && files['thumbnail'][0]) {
        deleteFileFromDisk(video.thumbnailUrl);
        updates.thumbnailUrl = `/uploads/${files['thumbnail'][0].filename}`;
      }
      if (files['video'] && files['video'][0]) {
        deleteFileFromDisk(video.videoUrl);
        updates.videoUrl = `/uploads/${files['video'][0].filename}`;
      }
    }

    const updated = await updateVideo(req.params.id, updates);
    res.json(updated);
  } catch (err) {
    console.error('Error updating video:', err);
    res.status(500).json({ error: 'Failed to update video' });
  }
});

// Delete Video (Admin only)
app.delete('/api/videos/:id', authenticateAdmin, async (req, res) => {
  try {
    const video = await getVideoById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    deleteFileFromDisk(video.thumbnailUrl);
    deleteFileFromDisk(video.videoUrl);

    await deleteVideo(req.params.id);
    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (err) {
    console.error('Error deleting video:', err);
    res.status(500).json({ error: 'Failed to delete video' });
  }
});


// --- PDFS CRUD ---

// Get PDFs for all courses or single course (Public)
app.get('/api/pdfs', async (req, res) => {
  try {
    const { courseId } = req.query;
    const pdfs = await getPdfs(courseId ? String(courseId) : undefined);
    res.json(pdfs);
  } catch (err) {
    console.error('Error fetching PDFs:', err);
    res.status(500).json({ error: 'Failed to retrieve PDFs' });
  }
});

// Upload PDF (Admin only)
app.post('/api/pdfs', authenticateAdmin, upload.single('pdf'), async (req, res) => {
  try {
    const { title, courseId } = req.body;
    if (!title || !courseId) {
      return res.status(400).json({ error: 'PDF name/title and courseSelection are required' });
    }

    const course = await getCourseById(courseId);
    if (!course) {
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

    await createPdf(newPdf);
    res.status(201).json(newPdf);
  } catch (err) {
    console.error('Error uploading PDF:', err);
    res.status(500).json({ error: 'Failed to upload PDF' });
  }
});

// Edit PDF metadata or file (Admin only)
app.put('/api/pdfs/:id', authenticateAdmin, upload.single('pdf'), async (req, res) => {
  try {
    const { title, courseId } = req.body;
    const pdf = await getPdfById(req.params.id);
    if (!pdf) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    const updates: Partial<Pdf> = {};
    if (title) updates.title = title;
    if (courseId) {
      const course = await getCourseById(courseId);
      if (!course) {
        return res.status(400).json({ error: 'Selected course does not exist' });
      }
      updates.courseId = courseId;
    }

    if (req.file) {
      deleteFileFromDisk(pdf.pdfUrl);
      updates.pdfUrl = `/uploads/${req.file.filename}`;
    }

    const updated = await updatePdf(req.params.id, updates);
    res.json(updated);
  } catch (err) {
    console.error('Error updating PDF:', err);
    res.status(500).json({ error: 'Failed to update PDF' });
  }
});

// Delete PDF (Admin only)
app.delete('/api/pdfs/:id', authenticateAdmin, async (req, res) => {
  try {
    const pdf = await getPdfById(req.params.id);
    if (!pdf) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    deleteFileFromDisk(pdf.pdfUrl);

    await deletePdf(req.params.id);
    res.json({ success: true, message: 'PDF deleted successfully' });
  } catch (err) {
    console.error('Error deleting PDF:', err);
    res.status(500).json({ error: 'Failed to delete PDF' });
  }
});


// Start backend server setup and load initial DB config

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
