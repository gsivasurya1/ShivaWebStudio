import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  FileText,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  UploadCloud,
  Loader2,
  CheckCircle,
  AlertCircle,
  FolderPlus,
  ArrowRight,
  ShieldAlert,
  FileDown,
  Database,
  Server
} from 'lucide-react';
import { Course, Video as VideoType, Pdf, Stats } from '../types';

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
  allCourses: Course[];
  refreshData: () => Promise<void>;
}

export default function AdminDashboard({ token, onLogout, allCourses, refreshData }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'videos' | 'pdfs'>('dashboard');
  const [stats, setStats] = useState<Stats>({ totalCourses: 0, totalVideos: 0, totalPdfs: 0 });
  const [loadingStats, setLoadingStats] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Full item arrays for detailed tables/lists
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [loadingLists, setLoadingLists] = useState(false);

  // FORM STATES: COURSE
  const [courseName, setCourseName] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseThumbnail, setCourseThumbnail] = useState<File | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);

  // FORM STATES: VIDEO
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCourseId, setVideoCourseId] = useState('');
  const [videoThumbnailFile, setVideoThumbnailFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoType | null>(null);
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);

  // FORM STATES: PDF
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfCourseId, setPdfCourseId] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [editingPdf, setEditingPdf] = useState<Pdf | null>(null);
  const [showPdfForm, setShowPdfForm] = useState(false);
  const [savingPdf, setSavingPdf] = useState(false);

  // Load stats and lists at start or when items change
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchLists = async () => {
    setLoadingLists(true);
    try {
      // Get all videos
      const vidRes = await fetch('/api/videos');
      if (vidRes.ok) {
        const vidData = await vidRes.json();
        setVideos(vidData);
      }
      // Get all pdfs
      const pdfRes = await fetch('/api/pdfs');
      if (pdfRes.ok) {
        const pdfData = await pdfRes.json();
        setPdfs(pdfData);
      }
    } catch (err) {
      console.error('Error loading admin lists', err);
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchLists();
  }, [token]);

  // Flash alerts helper
  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 4000);
  };

  // --- COURSE ACTIONS ---
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !courseDesc) {
      triggerError('Please fill in Course Name and Description');
      return;
    }

    setSavingCourse(true);
    const formData = new FormData();
    formData.append('name', courseName);
    formData.append('description', courseDesc);
    if (courseThumbnail) {
      formData.append('thumbnail', courseThumbnail);
    }

    try {
      const url = editingCourse ? `/api/courses/${editingCourse.id}` : '/api/courses';
      const method = editingCourse ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save course');
      }

      triggerSuccess(editingCourse ? 'Course updated successfully!' : 'Course created successfully!');
      resetCourseForm();
      await refreshData();
      await fetchStats();
    } catch (err: any) {
      triggerError(err.message || 'Error saving course data.');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleEditCourseClick = (course: Course) => {
    setEditingCourse(course);
    setCourseName(course.name);
    setCourseDesc(course.description);
    setCourseThumbnail(null);
    setShowCourseForm(true);
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('WARNING: Deleting this course will PERMANENTLY remove all associated video lessons and PDF study sheets. Are you sure you want to proceed?')) {
      return;
    }

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete course');
      }

      triggerSuccess('Course and all its assets successfully removed.');
      await refreshData();
      await fetchStats();
      await fetchLists();
    } catch (err: any) {
      triggerError(err.message || 'Failed to delete course');
    }
  };

  const resetCourseForm = () => {
    setCourseName('');
    setCourseDesc('');
    setCourseThumbnail(null);
    setEditingCourse(null);
    setShowCourseForm(false);
  };


  // --- VIDEO ACTIONS ---
  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle || !videoCourseId) {
      triggerError('Please specify lesson title and choose a course selection');
      return;
    }

    if (!editingVideo && !videoFile) {
      triggerError('Video file is required for new uploads');
      return;
    }

    setSavingVideo(true);
    const formData = new FormData();
    formData.append('title', videoTitle);
    formData.append('courseId', videoCourseId);
    if (videoThumbnailFile) {
      formData.append('thumbnail', videoThumbnailFile);
    }
    if (videoFile) {
      formData.append('video', videoFile);
    }

    try {
      const url = editingVideo ? `/api/videos/${editingVideo.id}` : '/api/videos';
      const method = editingVideo ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save video lesson');
      }

      triggerSuccess(editingVideo ? 'Lesson updated successfully!' : 'Video lesson uploaded successfully!');
      resetVideoForm();
      await fetchStats();
      await fetchLists();
      await refreshData();
    } catch (err: any) {
      triggerError(err.message || 'Error occurred while storing video asset.');
    } finally {
      setSavingVideo(false);
    }
  };

  const handleEditVideoClick = (vid: VideoType) => {
    setEditingVideo(vid);
    setVideoTitle(vid.title);
    setVideoCourseId(vid.courseId);
    setVideoThumbnailFile(null);
    setVideoFile(null);
    setShowVideoForm(true);
  };

  const handleDeleteVideo = async (vidId: string) => {
    if (!window.confirm('Are you sure you want to delete this video lesson? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/videos/${vidId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error('Failed to delete video');
      }

      triggerSuccess('Video lesson successfully deleted.');
      await fetchStats();
      await fetchLists();
      await refreshData();
    } catch (err: any) {
      triggerError(err.message || 'Failed to delete video lesson');
    }
  };

  const resetVideoForm = () => {
    setVideoTitle('');
    setVideoCourseId('');
    setVideoThumbnailFile(null);
    setVideoFile(null);
    setEditingVideo(null);
    setShowVideoForm(false);
  };


  // --- PDF ACTIONS ---
  const handleSavePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfTitle || !pdfCourseId) {
      triggerError('Please specify study sheet title and choose a course selection');
      return;
    }

    if (!editingPdf && !pdfFile) {
      triggerError('PDF file is required for new uploads');
      return;
    }

    setSavingPdf(true);
    const formData = new FormData();
    formData.append('title', pdfTitle);
    formData.append('courseId', pdfCourseId);
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }

    try {
      const url = editingPdf ? `/api/pdfs/${editingPdf.id}` : '/api/pdfs';
      const method = editingPdf ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save PDF');
      }

      triggerSuccess(editingPdf ? 'PDF metadata updated successfully!' : 'PDF study sheet uploaded successfully!');
      resetPdfForm();
      await fetchStats();
      await fetchLists();
      await refreshData();
    } catch (err: any) {
      triggerError(err.message || 'Failed to upload PDF study asset.');
    } finally {
      setSavingPdf(false);
    }
  };

  const handleEditPdfClick = (pdfItem: Pdf) => {
    setEditingPdf(pdfItem);
    setPdfTitle(pdfItem.title);
    setPdfCourseId(pdfItem.courseId);
    setPdfFile(null);
    setShowPdfForm(true);
  };

  const handleDeletePdf = async (pdfId: string) => {
    if (!window.confirm('Are you sure you want to delete this study material PDF? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/pdfs/${pdfId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error('Failed to delete PDF');
      }

      triggerSuccess('PDF material successfully deleted.');
      await fetchStats();
      await fetchLists();
      await refreshData();
    } catch (err: any) {
      triggerError(err.message || 'Failed to delete PDF material');
    }
  };

  const resetPdfForm = () => {
    setPdfTitle('');
    setPdfCourseId('');
    setPdfFile(null);
    setEditingPdf(null);
    setShowPdfForm(false);
  };


  // Helper to find course name for display in lists
  const getCourseName = (id: string) => {
    const course = allCourses.find(c => c.id === id);
    return course ? course.name : 'Unknown Course';
  };

  return (
    <div className="flex-grow bg-slate-50 flex flex-col md:flex-row min-h-[calc(100vh-4rem)]" id="dashboard-wrapper">
      {/* Toast Notification area */}
      {(successMessage || errorMessage) && (
        <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm w-full">
          {successMessage && (
            <div className="bg-slate-900 border border-emerald-500/30 text-white p-4 rounded-xl shadow-xl text-xs font-semibold flex items-center space-x-2.5 animate-slide-up">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="bg-red-900/90 border border-red-500/30 text-white p-4 rounded-xl shadow-xl text-xs font-semibold flex items-center space-x-2.5 animate-slide-up">
              <AlertCircle className="h-4.5 w-4.5 text-red-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex-shrink-0 flex flex-col" id="dashboard-sidebar">
        {/* Profile info badge */}
        <div className="p-6 border-b border-slate-800/80 bg-slate-950/40 flex items-center space-x-3">
          <div className="h-9 w-9 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold uppercase">
            S
          </div>
          <div className="overflow-hidden">
            <span className="block text-sm font-semibold text-white leading-tight">Shiva</span>
            <span className="block text-[10px] text-slate-500 font-mono tracking-wider uppercase mt-0.5">Platform Founder</span>
          </div>
        </div>

        {/* Menu list */}
        <nav className="p-4 space-y-1.5 flex-grow" id="sidebar-nav">
          <button
            onClick={() => { setActiveTab('dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white font-semibold'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => { setActiveTab('courses'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-blue-600 text-white font-semibold'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Manage Courses</span>
          </button>

          <button
            onClick={() => { setActiveTab('videos'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-blue-600 text-white font-semibold'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Video className="h-4 w-4" />
            <span>Manage Videos</span>
          </button>

          <button
            onClick={() => { setActiveTab('pdfs'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'pdfs'
                ? 'bg-blue-600 text-white font-semibold'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Manage PDFs</span>
          </button>
        </nav>

        {/* Logout area */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-red-900/30 border border-slate-700/60 hover:border-red-950 text-slate-400 hover:text-red-300 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out Panel</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Working Console */}
      <main className="flex-grow p-6 sm:p-10 overflow-y-auto" id="dashboard-console-panel">
        
        {/* --- 1. OVERVIEW SCREEN --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-10" id="overview-pane">
            <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Welcome back, Shiva
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Here is the current operational footprint of your ShivaWebStudio platform.
                </p>
              </div>
            </div>

            {/* Counters grid */}
            {loadingStats ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-slate-200 h-32 rounded-2xl"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Courses Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Total Courses</span>
                    <span className="block text-3xl font-bold text-slate-900 mt-2">{stats.totalCourses}</span>
                  </div>
                  <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl">
                    <BookOpen className="h-6 w-6" />
                  </div>
                </div>

                {/* Videos Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Uploaded Lessons</span>
                    <span className="block text-3xl font-bold text-slate-900 mt-2">{stats.totalVideos}</span>
                  </div>
                  <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-xl">
                    <Video className="h-6 w-6" />
                  </div>
                </div>

                {/* PDFs Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Study Documents</span>
                    <span className="block text-3xl font-bold text-slate-900 mt-2">{stats.totalPdfs}</span>
                  </div>
                  <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                    <FileText className="h-6 w-6" />
                  </div>
                </div>

                {/* Database Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Database Engine</span>
                    <span className="block text-sm font-extrabold text-slate-900 mt-2 truncate">
                      {stats.dbType === 'mongodb' ? 'MongoDB Atlas' : 'Local db.json'}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 mt-2 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      stats.dbStatus === 'connected' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                        : stats.dbStatus === 'disconnected' 
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        stats.dbStatus === 'connected' 
                          ? 'bg-emerald-500 animate-pulse' 
                          : stats.dbStatus === 'disconnected' 
                            ? 'bg-rose-500' 
                            : 'bg-amber-500 animate-pulse'
                      }`}></span>
                      {stats.dbStatus === 'connected' ? 'Connected' : stats.dbStatus === 'disconnected' ? 'Offline' : 'Local Fallback'}
                    </span>
                  </div>
                  <div className={`p-3.5 rounded-xl ${
                    stats.dbType === 'mongodb' 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : 'bg-amber-50 text-amber-600'
                  }`}>
                    <Database className="h-6 w-6" />
                  </div>
                </div>
              </div>
            )}

            {/* Recent activity log lists */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Lessons uploaded */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <h3 className="font-semibold text-slate-900">Recent Video Lessons</h3>
                  <button onClick={() => setActiveTab('videos')} className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5">
                    <span>Manage</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                {loadingLists ? (
                  <div className="py-6 text-center text-xs text-slate-400">Loading lists...</div>
                ) : videos.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">No lessons uploaded yet</div>
                ) : (
                  <div className="space-y-3">
                    {videos.slice(0, 5).map(v => (
                      <div key={v.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50/50 last:border-0">
                        <div className="truncate pr-4">
                          <span className="font-semibold text-slate-800 block truncate">{v.title}</span>
                          <span className="text-slate-400 block mt-0.5 truncate">{getCourseName(v.courseId)}</span>
                        </div>
                        <span className="text-slate-400 font-mono whitespace-nowrap">{new Date(v.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent PDFs uploaded */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <h3 className="font-semibold text-slate-900">Recent Study PDFs</h3>
                  <button onClick={() => setActiveTab('pdfs')} className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5">
                    <span>Manage</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                {loadingLists ? (
                  <div className="py-6 text-center text-xs text-slate-400">Loading lists...</div>
                ) : pdfs.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">No study PDFs uploaded yet</div>
                ) : (
                  <div className="space-y-3">
                    {pdfs.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50/50 last:border-0">
                        <div className="truncate pr-4">
                          <span className="font-semibold text-slate-800 block truncate">{p.title}</span>
                          <span className="text-slate-400 block mt-0.5 truncate">{getCourseName(p.courseId)}</span>
                        </div>
                        <span className="text-slate-400 font-mono whitespace-nowrap">{new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- 2. MANAGE COURSES SCREEN --- */}
        {activeTab === 'courses' && (
          <div className="space-y-8" id="courses-pane">
            <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Course Management
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Create, update, and remove your interactive frontend development courses.
                </p>
              </div>
              {!showCourseForm && (
                <button
                  onClick={() => { resetCourseForm(); setShowCourseForm(true); }}
                  className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all shadow-sm hover:shadow cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Course</span>
                </button>
              )}
            </div>

            {/* Course Form */}
            {showCourseForm && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <h3 className="font-bold text-slate-900 text-base">
                    {editingCourse ? 'Edit Course Settings' : 'Create New Educational Course'}
                  </h3>
                  <button
                    onClick={resetCourseForm}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                  >
                    Cancel Action
                  </button>
                </div>

                <form onSubmit={handleSaveCourse} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Course Name / Title
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Master React and Vite in 30 Days"
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      />
                    </div>

                    {/* Thumbnail File */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Course Thumbnail
                      </label>
                      <div className="flex items-center space-x-3">
                        <label className="flex items-center justify-center space-x-2 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 cursor-pointer transition-colors w-full">
                          <UploadCloud className="h-4.5 w-4.5 text-slate-400" />
                          <span className="truncate">{courseThumbnail ? courseThumbnail.name : 'Select Thumbnail File'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => e.target.files && setCourseThumbnail(e.target.files[0])}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <span className="block text-[11px] text-slate-400 mt-1.5">
                        JPEG or PNG format. If not provided, a stylish placeholder will be generated automatically.
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Course Description
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Give details about the goals, prerequisites, and outcome of this syllabus..."
                      value={courseDesc}
                      onChange={(e) => setCourseDesc(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                    <button
                      type="button"
                      onClick={resetCourseForm}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors border border-slate-200/60 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCourse}
                      className="inline-flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 disabled:opacity-80 cursor-pointer"
                    >
                      {savingCourse ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <span>{editingCourse ? 'Save Changes' : 'Create Course'}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Courses list table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {allCourses.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  <BookOpen className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                  <p>No courses registered yet. Click "Create Course" to get started.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Thumbnail</th>
                        <th className="py-4 px-6">Course Name</th>
                        <th className="py-4 px-6">Description</th>
                        <th className="py-4 px-6">Created On</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {allCourses.map(c => (
                        <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="h-12 w-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0">
                              <img
                                src={c.thumbnailUrl}
                                alt={c.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-900 truncate max-w-xs">{c.name}</td>
                          <td className="py-4 px-6 text-xs text-slate-500 line-clamp-2 mt-4 leading-relaxed max-w-sm border-0">{c.description}</td>
                          <td className="py-4 px-6 font-mono text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditCourseClick(c)}
                                className="p-2 hover:bg-slate-100 text-slate-600 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                                title="Edit settings"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(c.id)}
                                className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                                title="Delete course"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- 3. MANAGE VIDEOS SCREEN --- */}
        {activeTab === 'videos' && (
          <div className="space-y-8" id="videos-pane">
            <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Video Lesson Management
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Upload MP4 tutorial lessons, manage previews, and assign lessons to existing curriculum courses.
                </p>
              </div>
              {!showVideoForm && (
                <button
                  onClick={() => { resetVideoForm(); setShowVideoForm(true); }}
                  disabled={allCourses.length === 0}
                  className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Upload Video Lesson</span>
                </button>
              )}
            </div>

            {/* Courses empty constraint notification */}
            {allCourses.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs font-semibold flex items-start space-x-2.5">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-600 mt-0.5 flex-shrink-0" />
                <span>You must create at least one course under Course Management before uploading videos.</span>
              </div>
            )}

            {/* Video form layout */}
            {showVideoForm && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <h3 className="font-bold text-slate-900 text-base">
                    {editingVideo ? 'Edit Lesson Metadata' : 'Upload Video Lesson'}
                  </h3>
                  <button
                    onClick={resetVideoForm}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                  >
                    Cancel Action
                  </button>
                </div>

                <form onSubmit={handleSaveVideo} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Lesson Title / Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 03. Custom state hooks in detail"
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      />
                    </div>

                    {/* Course Selection */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Course Selection
                      </label>
                      <select
                        required
                        value={videoCourseId}
                        onChange={(e) => setVideoCourseId(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all cursor-pointer"
                      >
                        <option value="">-- Choose Target Syllabus Course --</option>
                        {allCourses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Thumbnail File */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Lesson Cover Image (Thumbnail)
                      </label>
                      <label className="flex items-center justify-center space-x-2 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 cursor-pointer transition-colors w-full">
                        <UploadCloud className="h-4.5 w-4.5 text-slate-400" />
                        <span className="truncate">{videoThumbnailFile ? videoThumbnailFile.name : 'Select Cover File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => e.target.files && setVideoThumbnailFile(e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <span className="block text-[11px] text-slate-400 mt-1.5">
                        Optional image to represent this lesson. A default coding cover will be used if omitted.
                      </span>
                    </div>

                    {/* Video File */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Video File (MP4)
                      </label>
                      <label className="flex items-center justify-center space-x-2 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 cursor-pointer transition-colors w-full">
                        <UploadCloud className="h-4.5 w-4.5 text-slate-400" />
                        <span className="truncate">{videoFile ? videoFile.name : editingVideo ? 'Keep current file (Optional upload)' : 'Select MP4 video lesson'}</span>
                        <input
                          type="file"
                          accept="video/mp4,video/*"
                          required={!editingVideo}
                          onChange={(e) => e.target.files && setVideoFile(e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <span className="block text-[11px] text-slate-400 mt-1.5">
                        MP4 standard format is recommended. File size limit is 100MB.
                      </span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                    <button
                      type="button"
                      onClick={resetVideoForm}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors border border-slate-200/60 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingVideo}
                      className="inline-flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 disabled:opacity-80 cursor-pointer"
                    >
                      {savingVideo ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Uploading File Assets (Wait)...</span>
                        </>
                      ) : (
                        <span>{editingVideo ? 'Save Changes' : 'Upload Video Lesson'}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {loadingLists ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
                  <p>Loading video library...</p>
                </div>
              ) : videos.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  <Video className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                  <p>No video lessons have been uploaded yet. Click "Upload Video Lesson" to add content.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Thumbnail</th>
                        <th className="py-4 px-6">Lesson Title</th>
                        <th className="py-4 px-6">Assigned Course</th>
                        <th className="py-4 px-6">Asset Link</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {videos.map(v => (
                        <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="h-10 w-16 bg-slate-100 rounded-md overflow-hidden border border-slate-200 flex-shrink-0">
                              <img
                                src={v.thumbnailUrl}
                                alt={v.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-900 truncate max-w-xs">{v.title}</td>
                          <td className="py-4 px-6 font-medium text-slate-500">{getCourseName(v.courseId)}</td>
                          <td className="py-4 px-6 text-xs text-blue-600 font-mono truncate max-w-[120px]" title={v.videoUrl}>
                            {v.videoUrl.startsWith('/uploads/') ? 'Local Upload' : 'External Asset'}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditVideoClick(v)}
                                className="p-2 hover:bg-slate-100 text-slate-600 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                                title="Edit lesson"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteVideo(v.id)}
                                className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                                title="Delete lesson"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- 4. MANAGE PDFS SCREEN --- */}
        {activeTab === 'pdfs' && (
          <div className="space-y-8" id="pdfs-pane">
            <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  PDF Material Management
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Upload PDF study guides, cheating sheets, and reference materials linked directly to courses.
                </p>
              </div>
              {!showPdfForm && (
                <button
                  onClick={() => { resetPdfForm(); setShowPdfForm(true); }}
                  disabled={allCourses.length === 0}
                  className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Upload Study PDF</span>
                </button>
              )}
            </div>

            {/* Courses empty constraint notification */}
            {allCourses.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs font-semibold flex items-start space-x-2.5">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-600 mt-0.5 flex-shrink-0" />
                <span>You must create at least one course under Course Management before uploading PDFs.</span>
              </div>
            )}

            {/* PDF form layout */}
            {showPdfForm && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <h3 className="font-bold text-slate-900 text-base">
                    {editingPdf ? 'Edit PDF Metadata' : 'Upload Study Material PDF'}
                  </h3>
                  <button
                    onClick={resetPdfForm}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                  >
                    Cancel Action
                  </button>
                </div>

                <form onSubmit={handleSavePdf} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        PDF Title / Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Flexbox Cheat Sheet & Visual Guide"
                        value={pdfTitle}
                        onChange={(e) => setPdfTitle(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      />
                    </div>

                    {/* Course Selection */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Course Selection
                      </label>
                      <select
                        required
                        value={pdfCourseId}
                        onChange={(e) => setPdfCourseId(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl px-4 py-3 text-sm outline-none transition-all cursor-pointer"
                      >
                        <option value="">-- Choose Syllabus Course --</option>
                        {allCourses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* PDF File */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        PDF Document File (.pdf)
                      </label>
                      <label className="flex items-center justify-center space-x-2 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-700 cursor-pointer transition-colors w-full">
                        <UploadCloud className="h-4.5 w-4.5 text-slate-400" />
                        <span className="truncate">{pdfFile ? pdfFile.name : editingPdf ? 'Keep existing PDF document (Optional upload)' : 'Select PDF study material file'}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          required={!editingPdf}
                          onChange={(e) => e.target.files && setPdfFile(e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <span className="block text-[11px] text-slate-400 mt-1.5">
                        Only standard PDF format matches. Recommended file size limit is 100MB.
                      </span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                    <button
                      type="button"
                      onClick={resetPdfForm}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors border border-slate-200/60 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingPdf}
                      className="inline-flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 disabled:opacity-80 cursor-pointer"
                    >
                      {savingPdf ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Uploading PDF File (Wait)...</span>
                        </>
                      ) : (
                        <span>{editingPdf ? 'Save Changes' : 'Upload Study PDF'}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {loadingLists ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
                  <p>Loading document registry...</p>
                </div>
              ) : pdfs.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-sm">
                  <FileText className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                  <p>No study PDFs uploaded yet. Click "Upload Study PDF" to enrich the course syllabus.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Icon</th>
                        <th className="py-4 px-6">PDF Document Title</th>
                        <th className="py-4 px-6">Assigned Course</th>
                        <th className="py-4 px-6">Uploaded Date</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {pdfs.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg inline-block">
                              <FileDown className="h-4 w-4" />
                            </div>
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-900 truncate max-w-xs">{p.title}</td>
                          <td className="py-4 px-6 font-medium text-slate-500">{getCourseName(p.courseId)}</td>
                          <td className="py-4 px-6 font-mono text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleEditPdfClick(p)}
                                className="p-2 hover:bg-slate-100 text-slate-600 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                                title="Edit PDF settings"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeletePdf(p.id)}
                                className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                                title="Delete PDF file"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
