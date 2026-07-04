import React, { useState } from 'react';
import { Play, FileText, ArrowRight, BookOpen, Loader2, Sparkles, Code2, Globe, ShieldCheck, HelpCircle, ChevronDown, Award } from 'lucide-react';
import { Course } from '../types';

interface HomePageProps {
  courses: Course[];
  loading: boolean;
  onExploreCourses: () => void;
  onSelectCourse: (id: string) => void;
}

export default function HomePage({ courses, loading, onExploreCourses, onSelectCourse }: HomePageProps) {
  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "Are these courses really free?",
      answer: "Yes, absolutely! All course materials, including high-definition video lessons and downloadable step-by-step PDF study guides, are 100% free with no hidden subscriptions or premium gates."
    },
    {
      question: "Can I download the study materials?",
      answer: "Definitely! Every course comes with accompanying PDF resources. You can view them directly on our custom fast-loading inline PDF reader or download them straight to your phone or computer for offline study."
    },
    {
      question: "Do I get a certificate of completion?",
      answer: "These courses are self-paced, code-first tutorials designed to help you build real-world developer portfolios. Completing all interactive projects will prepare you for standard front-end development industry roles."
    },
    {
      question: "How often is new content added?",
      answer: "Shiva publishes fresh programming lessons frequently. Make sure to follow Shiva's YouTube and Instagram channels to get instant notifications whenever a new module or cheat sheet drops!"
    }
  ];

  return (
    <div className="flex-grow bg-slate-50" id="homepage-container">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-100 py-24 sm:py-32" id="hero-section">
        {/* Abstract futuristic grid mesh overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.35]"></div>
        
        {/* Breathtaking glowing light beams */}
        <div className="absolute top-0 left-1/2 -z-10 h-[64rem] w-[80rem] -translate-x-1/2 [mask-image:radial-gradient(ellipse_at_top,white,transparent)] opacity-30">
          <div className="absolute -top-40 left-1/4 h-[35rem] w-[35rem] rounded-full bg-blue-400 blur-3xl animate-pulse"></div>
          <div className="absolute -top-20 right-1/4 h-[35rem] w-[35rem] rounded-full bg-indigo-400 blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/60 text-blue-700 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-8 animate-fade-in" id="hero-badge">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-spin-slow" />
            <span>ShivaWebStudio</span>
          </div>
          
          <h1 className="font-display text-5xl sm:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.05] mb-8" id="hero-heading">
            Learn Web Development <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">with ShivaWebStudio</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed mb-12" id="hero-subtitle">
            Learn HTML, CSS, JavaScript, React, and modern web development through free video lessons and downloadable PDF notes. Follow ShivaWebStudio on YouTube and Instagram to build real-world projects step by step.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto" id="hero-actions">
            <button
              onClick={onExploreCourses}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-blue-600/15 hover:shadow-blue-600/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              id="hero-explore-btn"
            >
              <span>Explore Courses</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 px-8 py-4 rounded-2xl font-bold shadow-sm transition-all cursor-pointer"
              id="hero-youtube-link"
            >
              <span>Watch on YouTube</span>
            </a>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-20 pt-10 border-t border-slate-100 text-center" id="hero-metrics">
            <div>
              <span className="block text-3xl font-bold text-slate-900 font-display">100%</span>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1 block">Free Education</span>
            </div>
            <div>
              <span className="block text-3xl font-bold text-slate-900 font-display">Syllabus-Rich</span>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1 block">Cheatsheets & PDFs</span>
            </div>
            <div>
              <span className="block text-3xl font-bold text-slate-900 font-display">Interactive</span>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1 block">HD Media Player</span>
            </div>
            <div>
              <span className="block text-3xl font-bold text-slate-900 font-display">Self-Paced</span>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1 block">On-Demand Lessons</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28" id="courses-section">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <div className="inline-flex items-center space-x-2 text-blue-600 font-bold text-xs uppercase tracking-widest mb-3">
              <span>Selected Syllabus</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" id="courses-heading">
              Featured Programming Series
            </h2>
            <p className="text-slate-500 mt-2 text-sm sm:text-base max-w-2xl">
              Step-by-step developer paths. Click into any series to stream lessons, check study sheets, and build modern portfolios.
            </p>
          </div>
          <button
            onClick={onExploreCourses}
            className="mt-6 md:mt-0 inline-flex items-center space-x-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors group cursor-pointer"
            id="courses-view-all-btn"
          >
            <span>View All Available Courses</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20" id="homepage-loading">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-slate-500 mt-4 font-medium text-sm">Retrieving interactive classes...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl shadow-sm" id="homepage-empty">
            <BookOpen className="h-14 w-14 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-950">No courses published yet</h3>
            <p className="text-slate-500 mt-2 max-w-md mx-auto text-sm">
              Shiva is drafting curriculum right now. Connect via YouTube & Instagram for real-time announcements.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="courses-grid">
            {courses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="group bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300/80 transition-all duration-300 flex flex-col hover:-translate-y-1"
                id={`course-card-${course.id}`}
              >
                {/* Cover Thumbnail */}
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

                {/* Content */}
                <div className="p-8 flex flex-col flex-grow">
                  <h3 className="font-display font-bold text-xl text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {course.name}
                  </h3>
                  <p className="text-slate-500 text-sm mt-3 line-clamp-3 leading-relaxed flex-grow">
                    {course.description}
                  </p>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Published {new Date(course.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => onSelectCourse(course.id)}
                      className="inline-flex items-center space-x-2 text-sm font-bold text-blue-600 hover:text-blue-700 cursor-pointer group/btn"
                      id={`course-open-btn-${course.id}`}
                    >
                      <span>Start Learning</span>
                      <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modern Bento Grid Benefits/Philosophy Section */}
      <section className="bg-slate-900 text-white py-20 sm:py-28 relative overflow-hidden" id="academy-perks">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <span className="text-blue-400 font-bold text-xs uppercase tracking-widest">Platform DNA</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-3">
              Why Learn With Shiva?
            </h2>
            <p className="text-slate-400 mt-4 text-sm sm:text-base">
              A meticulously engineered interface designed to eliminate learning friction and fast-track code mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Perk 1 */}
            <div className="bg-slate-800/50 border border-slate-800 rounded-3xl p-8 hover:border-indigo-500/30 transition-colors">
              <div className="h-12 w-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20">
                <Code2 className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-white">Project-First Method</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                We believe in zero-fluff learning. Every module takes you step-by-step through writing robust, functional code from scratch.
              </p>
            </div>

            {/* Perk 2 */}
            <div className="bg-slate-800/50 border border-slate-800 rounded-3xl p-8 hover:border-blue-500/30 transition-colors">
              <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-white">Downloadable Study PDFs</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                Complement video lessons with beautiful, print-ready cheatsheets and syllabus summaries to solidify your mental models.
              </p>
            </div>

            {/* Perk 3 */}
            <div className="bg-slate-800/50 border border-slate-800 rounded-3xl p-8 hover:border-violet-500/30 transition-colors">
              <div className="h-12 w-12 bg-violet-500/10 text-violet-400 rounded-2xl flex items-center justify-center mb-6 border border-violet-500/20">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-white">Full Accessibility</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                No subscription. No user profile lockouts. Just open the page, pick a course series, and start viewing lessons immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Beautiful Interactive Accordion FAQs Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28" id="faqs-section">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 text-indigo-600 font-bold text-xs uppercase tracking-widest mb-3">
            <HelpCircle className="h-4 w-4" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            Everything you need to know about the ShivaWebStudio syllabus and lesson material.
          </p>
        </div>

        <div className="space-y-4" id="faqs-list">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300"
                id={`faq-item-${idx}`}
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between text-left p-6 font-semibold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-4 animate-slide-down">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Breathtaking Call to Action banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28" id="cta-section">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 sm:p-16 shadow-xl shadow-blue-900/10">
          {/* Subtle decoration elements */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          <div className="absolute -right-12 -bottom-12 h-64 w-64 bg-white/5 rounded-full blur-2xl"></div>

          <div className="relative z-10 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Ready to Upgrade Your Developer Career?
            </h2>
            <p className="text-blue-100/90 mt-4 text-sm sm:text-base leading-relaxed">
              Dive into our interactive curriculum and download precise HTML, CSS, JavaScript, and React checklists created to help you code with confidence.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={onExploreCourses}
                className="bg-white text-blue-700 hover:bg-blue-50 px-8 py-3.5 rounded-xl font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                Start Learning Now
              </button>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2 border border-white/30 hover:border-white/50 bg-white/5 hover:bg-white/10 text-white px-8 py-3.5 rounded-xl font-bold text-sm transition-colors cursor-pointer"
              >
                <span>Subscribe on YouTube</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
