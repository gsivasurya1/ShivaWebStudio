import React from 'react';
import { BookOpen, Youtube, Instagram, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-16" id="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-2.5 rounded-2xl">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-display font-extrabold text-xl text-white tracking-tight">
              Shiva<span className="bg-gradient-to-r from-blue-500 to-indigo-400 bg-clip-text text-transparent">WebStudio</span>
            </span>
          </div>

          {/* Social connections */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 text-sm">
            <span className="text-slate-500 font-bold tracking-wide uppercase text-xs">Join from social channels:</span>
            <div className="flex items-center space-x-6">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-850 border border-slate-800/80 hover:border-slate-700/80 text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-all font-medium"
                id="footer-youtube-link"
              >
                <Youtube className="h-4.5 w-4.5 text-red-500" />
                <span>YouTube Channel</span>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-850 border border-slate-800/80 hover:border-slate-700/80 text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-all font-medium"
                id="footer-instagram-link"
              >
                <Instagram className="h-4.5 w-4.5 text-pink-500" />
                <span>Instagram Feed</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900/80 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} ShivaWebStudio. All rights reserved.</p>
          <p className="flex items-center space-x-1.5">
            <span>Created with</span>
            <Heart className="h-3.5 w-3.5 text-red-500 fill-current" />
            <span>for developers from Instagram & YouTube.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
