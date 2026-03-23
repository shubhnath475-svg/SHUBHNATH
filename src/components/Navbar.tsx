import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, Menu, X, User, LogOut, LayoutDashboard, 
  Home, Image, Sparkles, Wrench, FileCode, ShoppingCart, 
  Globe, ChevronDown, ChevronUp, Search, Moon, Sun, ArrowRight
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openSidebarGroup, setOpenSidebarGroup] = useState<string | null>('Product');
  const [isDark, setIsDark] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();
  const { user, logout, loginWithGoogle } = useFirebase();

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen || isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isSidebarOpen]);

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const toggleSidebarGroup = (name: string) => {
    setOpenSidebarGroup(openSidebarGroup === name ? null : name);
  };

  const navGroups = [
    {
      name: 'Product',
      icon: Image,
      items: [
        { name: 'AI Photo Enhancer', path: '/tools/photo-enhancer' },
        { name: 'Background Remover', path: '/tools/background-remover' },
        { name: 'Photo Maker', path: '/tools/photo-maker' },
        { name: 'Signature Maker', path: '/tools/signature-maker' },
        { name: 'AI Resume Improver', path: '/tools/resume-improver' },
      ]
    },
    {
      name: 'Solution',
      icon: Sparkles,
      items: [
        { name: 'Resume Builder', path: '/tools/resume-builder' },
        { name: 'AI Notes', path: '/tools/ai-notes' },
        { name: 'Quiz Generator', path: '/tools/quiz-generator' },
        { name: 'Time Table', path: '/tools/time-table' },
        { name: 'Exam Countdown', path: '/tools/exam-countdown' },
      ]
    },
    {
      name: 'Tools',
      icon: Wrench,
      items: [
        { name: 'Browse All Tools', path: '/tools' },
        { name: 'Admit Card', path: '/tools/admit-card' },
        { name: 'Certificate Generator', path: '/tools/certificate-generator' },
        { name: 'ID Card Maker', path: '/tools/id-card-maker' },
        { name: 'Letter Generator', path: '/tools/letter-generator' },
        { name: 'Marksheet Generator', path: '/tools/marksheet-generator' },
        { name: 'PDF Tools', path: '/tools/pdf-tools' },
        { name: 'Question Paper Generator', path: '/tools/question-paper' },
      ]
    }
  ];

  return (
    <nav className="sticky top-0 z-40 glass shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              aria-label="Open Tools Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary p-2 rounded-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-slate-900 hidden sm:block">StudyTools<span className="text-primary">Hub</span></span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link to="/" className="font-medium text-slate-600 hover:text-primary transition-colors">Home</Link>
            <Link to="/tools" className="font-medium text-slate-600 hover:text-primary transition-colors">Explore Tools</Link>
            
            {navGroups.map((group) => (
              <div key={group.name} className="relative group">
                <button className="flex items-center space-x-1 font-medium text-slate-600 group-hover:text-primary transition-colors">
                  <span>{group.name}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-slate-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all py-2 z-50">
                  {group.items.map((item) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <Link to="/api" className="font-medium text-slate-600 hover:text-primary transition-colors">API</Link>
            <Link to="/pricing" className="font-medium text-slate-600 hover:text-primary transition-colors">Pricing</Link>
            
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all mr-2"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4 pl-4 border-l border-slate-200">
                <Link to="/dashboard" className="flex items-center space-x-2 group">
                  <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-bold text-slate-700 group-hover:text-primary transition-colors">
                    {user.displayName?.split(' ')[0] || 'User'}
                  </span>
                </Link>
                <button 
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-600 font-medium hover:text-primary transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-primary text-white px-5 py-2 rounded-full font-medium hover:bg-secondary transition-all shadow-md shadow-primary/20"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Profile Button (Top Right) */}
          <div className="lg:hidden flex items-center">
            {user ? (
              <Link to="/dashboard" className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/20 p-0.5">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary rounded-full">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </Link>
            ) : (
              <Link to="/login" className="text-primary font-bold text-sm">Sign In</Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-100 pb-safe shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
        <div className="flex justify-around items-center h-16 px-4">
          <Link to="/" className={`flex flex-col items-center space-y-1 ${location.pathname === '/' ? 'text-primary' : 'text-slate-400'}`}>
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Home</span>
          </Link>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className={`flex flex-col items-center space-y-1 ${isSidebarOpen ? 'text-primary' : 'text-slate-400'}`}
          >
            <Wrench className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Tools</span>
          </button>
          <Link to="/dashboard" className={`flex flex-col items-center space-y-1 ${location.pathname === '/dashboard' ? 'text-primary' : 'text-slate-400'}`}>
            <LayoutDashboard className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Panel</span>
          </Link>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className={`flex flex-col items-center space-y-1 ${isOpen ? 'text-primary' : 'text-slate-400'}`}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            <span className="text-[10px] font-bold uppercase tracking-tighter">Menu</span>
          </button>
        </div>
      </div>

      {/* Left Sidebar Drawer for Tools */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] sm:w-[320px] bg-white z-50 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center space-x-2">
                  <div className="bg-primary p-2 rounded-lg">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-lg font-display font-bold text-slate-900">All Tools</span>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {navGroups.map((group) => (
                  <div key={group.name} className="space-y-2">
                    <button
                      onClick={() => toggleSidebarGroup(group.name)}
                      className="w-full flex items-center justify-between p-2 text-slate-800 hover:bg-slate-50 rounded-xl transition-colors group"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          <group.icon className="w-4 h-4" />
                        </div>
                        <span className="font-bold">{group.name}</span>
                      </div>
                      {openSidebarGroup === group.name ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                    
                    <AnimatePresence>
                      {openSidebarGroup === group.name && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden pl-11 space-y-1"
                        >
                          {group.items.map((item) => (
                            <Link
                              key={item.name}
                              to={item.path}
                              onClick={() => setIsSidebarOpen(false)}
                              className="flex items-center justify-between py-2.5 pr-2 text-sm text-slate-500 hover:text-primary transition-colors group/item"
                            >
                              <span>{item.name}</span>
                              <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all" />
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
                
                <div className="pt-4 border-t border-slate-100">
                  <Link
                    to="/tools"
                    onClick={() => setIsSidebarOpen(false)}
                    className="flex items-center justify-center w-full py-3 bg-primary/5 text-primary rounded-xl font-bold hover:bg-primary/10 transition-colors"
                  >
                    Browse All Tools Directory
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Nav Bottom Sheet */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white z-50 lg:hidden overflow-y-auto shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.15)] rounded-t-[3rem] border-t border-slate-100 h-[65vh]"
            >
              <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 flex justify-center pt-4 pb-2">
                <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
              </div>
              <div className="p-6 pt-2 space-y-8">
                {/* Auth Buttons */}
                {!user ? (
                  <div className="flex flex-col space-y-3">
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-3 px-4 border border-slate-200 text-slate-600 rounded-full font-bold hover:bg-slate-50 transition-all text-center"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-3 px-4 bg-primary text-white rounded-full font-bold hover:bg-secondary transition-all text-center shadow-lg shadow-primary/20"
                    >
                      Create Account
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-2xl">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-full h-full p-2 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.displayName}</p>
                      <p className="text-[10px] text-slate-500">{user.email}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center space-x-4 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>

                  <Link
                    to="/"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-4 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Home className="w-5 h-5" />
                    <span className="font-medium">Home</span>
                  </Link>

                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setIsSidebarOpen(true);
                    }}
                    className="w-full flex items-center space-x-4 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <Wrench className="w-5 h-5" />
                    <span className="font-medium">Explore Tools</span>
                  </button>

                  {/* Remove the redundant navGroups from the bottom sheet since they are now in the sidebar */}
                  <Link
                    to="/api"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-4 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <FileCode className="w-5 h-5" />
                    <span className="font-medium">API</span>
                  </Link>

                  <Link
                    to="/pricing"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-4 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span className="font-medium">Pricing</span>
                  </Link>

                  {user && (
                    <button
                      onClick={() => {
                        logout();
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center space-x-4 px-4 py-3 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <span className="font-medium">Sign out</span>
                    </button>
                  )}
                </div>

                {/* Language Button */}
                <div className="pt-8">
                  <button className="w-full flex items-center justify-center space-x-2 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
                    <Globe className="w-4 h-4" />
                    <span className="text-sm font-medium">English</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
}
