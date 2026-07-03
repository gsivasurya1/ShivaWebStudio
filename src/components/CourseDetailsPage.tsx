import React, { useState } from 'react';
import { ArrowLeft, Play, Download, FileText, Video, ExternalLink, Calendar, BookOpen, AlertCircle } from 'lucide-react';
import { Course, Video as VideoType, Pdf } from '../types';

interface CourseDetailsPageProps {
  course: Course;
  videos: VideoType[];
  pdfs: Pdf[];
  loading: boolean;
  onBack: () => void;
  onOpenPdf: (pdfUrl: string, title: string) => void;
}

export default function CourseDetailsPage({
  course,
  videos,
  pdfs,
  loading,
  onBack,
  onOpenPdf,
}: CourseDetailsPageProps) {
  const [activeVideo, setActiveVideo] = useState<VideoType | null>(null);

  // Helper to resolve video URLs cleanly
  const resolveUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return url; // relative `/uploads/...` which resolves correctly on same origin
  };

  return (
    <div className="flex-grow bg-slate-50 py-12 sm:py-20" id="course-details-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition-all cursor-pointer mb-10 group"
          id="course-details-back-btn"
        >
          <ArrowLeft className="h-4.5 w-4.5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Curriculum</span>
        </button>

        {/* Course Header Banner */}
        <div className="bg-white border border-slate-200/50 rounded-3xl overflow-hidden shadow-sm p-8 sm:p-10 mb-12 flex flex-col lg:flex-row gap-10 items-center" id="course-banner">
          {/* Cover image */}
          <div className="w-full lg:w-1/3 aspect-video lg:aspect-auto lg:h-56 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 shadow-inner">
            <img
              src={course.thumbnailUrl}
              alt={course.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60';
              }}
            />
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center flex-grow text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-4">
              <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-blue-100">
                Full Curriculum
              </span>
              <span className="text-xs text-slate-400 font-mono flex items-center space-x-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>Published {new Date(course.createdAt).toLocaleDateString()}</span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {course.name}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-4 leading-relaxed max-w-3xl">
              {course.description}
            </p>
          </div>
        </div>

        {/* Video Player Display (if active) */}
        {activeVideo && (
          <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-2xl mb-16 border border-slate-800/60 animate-fade-in" id="video-theater-mode">
            <div className="aspect-video w-full relative bg-black">
              <video
                src={resolveUrl(activeVideo.videoUrl)}
                controls
                autoPlay
                className="w-full h-full"
                id="main-video-player"
              />
            </div>
            <div className="p-8 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-t border-slate-800">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 bg-blue-500 rounded-full animate-ping"></span>
                  <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">Now Playing Lesson</span>
                </div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl mt-2 text-slate-100">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="border border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
                id="close-player-btn"
              >
                Close Player
              </button>
            </div>
          </div>
        )}

        {/* Content Tabs (Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12" id="course-curriculum">
          {/* Video Lessons column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
              <Video className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-extrabold text-slate-900">Syllabus Video Lessons ({videos.length})</h2>
            </div>

            {videos.length === 0 ? (
              <div className="bg-white border border-slate-200/50 rounded-3xl p-12 text-center shadow-sm" id="videos-empty">
                <AlertCircle className="h-10 w-10 text-slate-400 mx-auto mb-4" />
                <h4 className="text-base font-bold text-slate-800">No lessons uploaded yet</h4>
                <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto">Shiva is currently editing and compiling HD programming tutorials for this specific track.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8" id="videos-list">
                {videos.map((vid) => {
                  const isPlaying = activeVideo?.id === vid.id;
                  return (
                    <div
                      key={vid.id}
                      className={`bg-white border rounded-3xl overflow-hidden transition-all duration-300 flex flex-col h-full hover:-translate-y-1 ${
                        isPlaying
                          ? 'border-blue-500 ring-4 ring-blue-500/10'
                          : 'border-slate-200/60 hover:border-slate-300 shadow-sm hover:shadow-lg'
                      }`}
                      id={`video-item-${vid.id}`}
                    >
                      {/* Cover thumbnail */}
                      <div className="relative aspect-video overflow-hidden bg-slate-100 flex-shrink-0 group">
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-75"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60';
                          }}
                        />
                        <div className="absolute inset-0 bg-slate-950/30 group-hover:bg-slate-950/50 transition-all flex items-center justify-center">
                          <button
                            onClick={() => {
                              setActiveVideo(vid);
                              window.scrollTo({ top: 120, behavior: 'smooth' });
                            }}
                            className="bg-blue-600 text-white p-4 rounded-full shadow-xl transform group-hover:scale-110 transition-all cursor-pointer focus:outline-none border-4 border-white/20"
                            title="Watch Lesson"
                            id={`play-btn-thumbnail-${vid.id}`}
                          >
                            <Play className="h-5.5 w-5.5 fill-current ml-0.5" />
                          </button>
                        </div>
                      </div>

                      {/* Meta details */}
                      <div className="p-6 flex flex-col flex-grow">
                        <h4 className="font-bold text-slate-900 text-base leading-snug flex-grow line-clamp-2">
                          {vid.title}
                        </h4>
                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[11px] font-mono text-slate-400">
                            Uploaded {new Date(vid.createdAt).toLocaleDateString()}
                          </span>
                          <button
                            onClick={() => {
                              setActiveVideo(vid);
                              window.scrollTo({ top: 120, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                            id={`watch-btn-${vid.id}`}
                          >
                            <span>{isPlaying ? 'Now Playing' : 'Watch Lesson'}</span>
                            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Study Materials Column */}
          <div className="space-y-8">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
              <FileText className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-extrabold text-slate-900">Study Materials ({pdfs.length})</h2>
            </div>

            {pdfs.length === 0 ? (
              <div className="bg-white border border-slate-200/50 rounded-3xl p-10 text-center shadow-sm" id="pdfs-empty">
                <AlertCircle className="h-9 w-9 text-slate-400 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-800">No PDFs available</h4>
                <p className="text-xs text-slate-500 mt-2">Study guides and coding checklists will appear here when posted by Shiva.</p>
              </div>
            ) : (
              <div className="space-y-4" id="pdfs-list">
                {pdfs.map((pdf) => (
                  <div
                    key={pdf.id}
                    className="bg-white border border-slate-200/60 hover:border-slate-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between gap-4 group"
                    id={`pdf-item-${pdf.id}`}
                  >
                    <div className="flex items-center space-x-4 overflow-hidden">
                      <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                        <FileText className="h-5.5 w-5.5" />
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-slate-900 text-sm leading-snug truncate">
                          {pdf.title}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400 block mt-0.5 uppercase tracking-wide">
                          Curated PDF File
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onOpenPdf(pdf.pdfUrl, pdf.title)}
                      className="bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 transition-all flex-shrink-0 cursor-pointer"
                      title="Open and Download PDF"
                      id={`pdf-download-btn-${pdf.id}`}
                    >
                      <Download className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Tips Box */}
            <div className="bg-gradient-to-tr from-slate-900 to-slate-850 text-white rounded-3xl p-8 shadow-sm relative overflow-hidden" id="details-sidebar-tips">
              <div className="absolute right-0 top-0 h-24 w-24 bg-white/5 rounded-full blur-xl"></div>
              <h3 className="font-display font-bold text-lg mb-3 flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-blue-400" />
                <span>Active Learning Tip</span>
              </h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                For maximum retention, download and review the study PDFs before streaming the video lessons. Compile the sample code on your machine while following along with Shiva!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
