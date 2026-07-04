import React, { useState, useEffect } from 'react';
import { BookOpen, Lock, LayoutDashboard, LogOut, Menu, X, Shield, Database } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: any) => void;
  isAdmin: boolean;
  onLogout: () => void;
}

export default function Navbar({ currentPage, setCurrentPage, isAdmin, onLogout }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState<{ dbType: string; dbStatus: string; message: string } | null>(null);

  useEffect(() => {
    const fetchDbStatus = async () => {
      try {
        const res = await fetch('/api/db-status');
        if (res.ok) {
          const data = await res.json();
          setDbStatus(data);
        }
      } catch (err) {
        console.error('Error fetching db status in navbar:', err);
      }
    };
    fetchDbStatus();
    const interval = setInterval(fetchDbStatus, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: 'Home', value: 'home' },
    { label: 'Courses', value: 'courses' },
  ];

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="navbar-container">
        <div className="flex justify-between h-20">
          {/* Logo */}
          <div className="flex items-center">
            <button
              onClick={() => handleNavigate('home')}
              className="flex items-center space-x-3 group focus:outline-none"
              id="navbar-logo-btn"
            >
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-2.5 rounded-2xl group-hover:from-blue-700 group-hover:to-indigo-700 transition-all shadow-md shadow-blue-500/10 group-hover:scale-105">
                <BookOpen className="h-5.5 w-5.5" />
              </div>
              <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
                Shiva<span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">WebStudio</span>
              </span>
              <div className="flex items-center space-x-2">
                <div className="hidden sm:flex items-center space-x-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-emerald-100">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span>Live</span>
                </div>
                {dbStatus && (
                  <div 
                    title={dbStatus.message}
                    className={`hidden sm:flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border transition-all ${
                      dbStatus.dbStatus === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : dbStatus.dbStatus === 'disconnected'
                          ? 'bg-rose-50 text-rose-700 border-rose-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    <span>{dbStatus.dbType === 'mongodb' ? 'Atlas Connected' : 'Local Fallback'}</span>
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const isActive = currentPage === item.value;
              return (
                <button
                  key={item.value}
                  onClick={() => handleNavigate(item.value)}
                  className={`relative font-semibold text-sm transition-all py-2 cursor-pointer ${
                    isActive
                      ? 'text-blue-600'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                  id={`nav-${item.value}-btn`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full animate-fade-in"></span>
                  )}
                </button>
              );
            })}

            {isAdmin ? (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleNavigate('admin-dashboard')}
                  className="flex items-center space-x-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 text-blue-700 px-5 h-11 rounded-2xl font-bold text-sm transition-all shadow-sm"
                  id="nav-dashboard-btn"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Admin Panel</span>
                </button>
                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1.5 hover:bg-slate-50 text-slate-600 hover:text-slate-950 px-4 h-11 rounded-2xl font-bold text-sm transition-all"
                  id="nav-logout-btn"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavigate('admin-login')}
                className="flex items-center space-x-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 px-5 h-11 rounded-2xl font-bold text-sm transition-all cursor-pointer shadow-sm"
                id="nav-login-btn"
              >
                <Lock className="h-4 w-4 text-slate-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-500 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none"
              id="navbar-mobile-toggle"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg" id="navbar-mobile-menu">
          {navItems.map((item) => (
            <button
              key={item.value}
              onClick={() => handleNavigate(item.value)}
              className={`block w-full text-left px-3 py-2.5 rounded-xl font-medium text-base transition-colors ${
                currentPage === item.value
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              id={`nav-mobile-${item.value}-btn`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-4 border-t border-slate-100 mt-2 space-y-2">
            {isAdmin ? (
              <>
                <button
                  onClick={() => handleNavigate('admin-dashboard')}
                  className="flex items-center justify-center space-x-2 w-full bg-blue-50 text-blue-700 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                  id="nav-mobile-dashboard-btn"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center space-x-2 w-full bg-slate-50 text-slate-600 hover:text-slate-900 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                  id="nav-mobile-logout-btn"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => handleNavigate('admin-login')}
                className="flex items-center justify-center space-x-2 w-full border border-slate-200 hover:bg-slate-50 py-2.5 rounded-xl font-semibold text-sm text-slate-700 transition-colors"
                id="nav-mobile-login-btn"
              >
                <Lock className="h-4 w-4 text-slate-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
