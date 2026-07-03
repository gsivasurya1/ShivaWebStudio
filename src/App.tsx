import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import CoursesPage from './components/CoursesPage';
import CourseDetailsPage from './components/CourseDetailsPage';
import PdfViewerPage from './components/PdfViewerPage';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { Course, Video, Pdf } from './types';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'courses' | 'course-details' | 'pdf-viewer' | 'admin-login' | 'admin-dashboard'>('home');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // Course Details specific states
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedVideos, setSelectedVideos] = useState<Video[]>([]);
  const [selectedPdfs, setSelectedPdfs] = useState<Pdf[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // PDF Viewer states
  const [selectedPdfUrl, setSelectedPdfUrl] = useState<string | null>(null);
  const [selectedPdfTitle, setSelectedPdfTitle] = useState<string | null>(null);

  // Admin authentication states
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('shiva_admin_token'));
  const [isAdmin, setIsAdmin] = useState(false);
  const [verifyingSession, setVerifyingSession] = useState(false);

  // Fetch all courses at startup and expose as a refresh trigger
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await fetch('/api/courses');
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  // Verify Admin Session on start if token exists
  useEffect(() => {
    const verifyToken = async () => {
      if (!adminToken) {
        setIsAdmin(false);
        return;
      }
      setVerifyingSession(true);
      try {
        const res = await fetch('/api/auth/verify', {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        if (res.ok) {
          setIsAdmin(true);
        } else {
          // Token is expired or invalid
          localStorage.removeItem('shiva_admin_token');
          setAdminToken(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error('Session verification error', err);
        setIsAdmin(false);
      } finally {
        setVerifyingSession(false);
      }
    };
    verifyToken();
  }, [adminToken]);

  useEffect(() => {
    fetchCourses();
  }, []);

  // Handle detailed course syllabus loader (lessons & PDFs)
  const handleSelectCourse = async (courseId: string) => {
    setLoadingDetails(true);
    setCurrentPage('course-details');
    try {
      const res = await fetch(`/api/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedCourse(data.course);
        setSelectedVideos(data.videos);
        setSelectedPdfs(data.pdfs);
      }
    } catch (err) {
      console.error('Failed to retrieve course details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Open PDF study materials
  const handleOpenPdf = (pdfUrl: string, title: string) => {
    setSelectedPdfUrl(pdfUrl);
    setSelectedPdfTitle(title);
    setCurrentPage('pdf-viewer');
  };

  // Login event triggers
  const handleLoginSuccess = (token: string) => {
    setAdminToken(token);
    setIsAdmin(true);
    setCurrentPage('admin-dashboard');
  };

  // Logouts trigger
  const handleLogout = () => {
    localStorage.removeItem('shiva_admin_token');
    setAdminToken(null);
    setIsAdmin(false);
    setCurrentPage('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900" id="shivawebstudio-app">
      {/* Dynamic Session Loading Mask */}
      {verifyingSession && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center space-x-3">
            <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
            <span className="text-xs font-semibold text-slate-800">Verifying secure admin session...</span>
          </div>
        </div>
      )}

      {/* Nav Header */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={(page) => setCurrentPage(page)}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      {/* Active Body Page */}
      <div className="flex-grow flex flex-col">
        {currentPage === 'home' && (
          <HomePage
            courses={courses}
            loading={loadingCourses}
            onExploreCourses={() => setCurrentPage('courses')}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {currentPage === 'courses' && (
          <CoursesPage
            courses={courses}
            loading={loadingCourses}
            onSelectCourse={handleSelectCourse}
          />
        )}

        {currentPage === 'course-details' && (
          selectedCourse ? (
            <CourseDetailsPage
              course={selectedCourse}
              videos={selectedVideos}
              pdfs={selectedPdfs}
              loading={loadingDetails}
              onBack={() => setCurrentPage('courses')}
              onOpenPdf={handleOpenPdf}
            />
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center py-24">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              <p className="text-sm font-medium text-slate-500 mt-2">Loading Syllabus details...</p>
            </div>
          )
        )}

        {currentPage === 'pdf-viewer' && (
          selectedPdfUrl && selectedPdfTitle ? (
            <PdfViewerPage
              pdfUrl={selectedPdfUrl}
              pdfTitle={selectedPdfTitle}
              onBack={() => setCurrentPage('course-details')}
            />
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center py-24">
              <span className="text-sm text-slate-500">No PDF document selected.</span>
            </div>
          )
        )}

        {currentPage === 'admin-login' && (
          <AdminLogin onLoginSuccess={handleLoginSuccess} />
        )}

        {currentPage === 'admin-dashboard' && (
          adminToken ? (
            <AdminDashboard
              token={adminToken}
              onLogout={handleLogout}
              allCourses={courses}
              refreshData={fetchCourses}
            />
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center py-24 text-slate-400 text-sm font-semibold">
              Restricted Area: Access Denied.
            </div>
          )
        )}
      </div>

      {/* Footer Area */}
      <Footer />
    </div>
  );
}
