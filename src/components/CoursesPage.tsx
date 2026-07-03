import React, { useState } from 'react';
import { BookOpen, Video, FileText, ArrowRight, Loader2, Award, Search, Sparkles } from 'lucide-react';
import { Course } from '../types';

interface CoursesPageProps {
  courses: Course[];
  loading: boolean;
  onSelectCourse: (id: string) => void;
}

export default function CoursesPage({ courses, loading, onSelectCourse }: CoursesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter courses based on search criteria
  const filteredCourses = courses.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-grow bg-slate-50 py-16 sm:py-24" id="courses-page-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-blue-100">
            <Sparkles className="h-3 w-3 animate-spin-slow" />
            <span>Interactive Catalog</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4" id="courses-title">
            All Programming Courses
          </h1>
          <p className="text-slate-600 text-base sm:text-lg" id="courses-subtitle">
            Explore Shiva's handpicked educational series. Instant HD lesson streaming and beautiful downloadable study checklists.
          </p>

          {/* Premium Search input bar */}
          <div className="mt-10 max-w-md mx-auto relative" id="courses-search-bar">
            <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-5 w-5" />
            </div>
            <input
              type="text"
              placeholder="Search course title or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition-all"
            />
          </div>
        </div>

        {/* Course Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24" id="courses-page-loading">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-slate-500 mt-4 font-medium text-sm">Loading curriculum...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200/60 rounded-3xl max-w-xl mx-auto shadow-sm" id="courses-page-empty">
            <BookOpen className="h-14 w-14 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-950">No courses match your search</h3>
            <p className="text-slate-500 mt-2 text-sm px-6">
              {searchQuery ? "We couldn't find any courses with those keywords. Try different search terms or browse the main categories!" : "Check back later! Shiva is drafting new frontend courses right now."}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-6 text-sm font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Clear Search Filter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="courses-page-grid">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="group bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300/80 transition-all duration-300 flex flex-col h-full hover:-translate-y-1"
                id={`course-detail-card-${course.id}`}
              >
                {/* Thumbnail image */}
                <div className="relative aspect-video overflow-hidden bg-slate-100">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60';
                    }}
                  />
                  <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center space-x-1">
                    <Award className="h-3.5 w-3.5 text-blue-400" />
                    <span>Free Access</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-8 flex flex-col flex-grow">
                  <h3 className="font-display font-bold text-xl text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {course.name}
                  </h3>
                  <p className="text-slate-500 text-sm mt-3 line-clamp-3 leading-relaxed flex-grow">
                    {course.description}
                  </p>

                  {/* Resource Counters */}
                  <div className="grid grid-cols-2 gap-4 mt-8 py-4 px-4 bg-slate-50 border border-slate-100 rounded-2xl" id={`course-counters-${course.id}`}>
                    <div className="flex items-center space-x-2 text-slate-600">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                        <Video className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lessons</span>
                        <span className="text-sm font-bold text-slate-800 leading-none mt-1">{course.videoCount ?? 0} class{course.videoCount === 1 ? '' : 'es'}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-600">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Checklists</span>
                        <span className="text-sm font-bold text-slate-800 leading-none mt-1">{course.pdfCount ?? 0} PDF{course.pdfCount === 1 ? '' : 's'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectCourse(course.id)}
                    className="mt-6 w-full inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3.5 px-4 rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-500/10 hover:shadow-blue-500/20"
                    id={`course-page-open-btn-${course.id}`}
                  >
                    <span>Open Syllabus</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
