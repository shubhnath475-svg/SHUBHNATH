import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Filter, FileText, Camera, CreditCard, Calendar, 
  FilePlus, Award, GraduationCap, PenTool, Sparkles, 
  ImageIcon, Signature, FileEdit, BookOpen, CheckSquare, 
  Clock, Scissors, Layers, FileSignature, X, ArrowRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ToolCard from '../components/ToolCard';
import { useFirebase } from '../context/FirebaseContext';

export default function Tools() {
  const { user, loginWithGoogle } = useFirebase();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const allTools = [
    // Core Tools
    { title: "Passport Photo Maker", description: "Generate multiple passport size photos on an A4 sheet.", icon: Camera, path: "/tools/photo-maker", category: "Core Tools" },
    { title: "Resume Builder", description: "Create a professional resume with easy templates.", icon: FileText, path: "/tools/resume-builder", category: "Core Tools" },
    { title: "Admit Card Generator", description: "Design and print professional admit cards.", icon: CreditCard, path: "/tools/admit-card", category: "Core Tools" },
    { title: "Time Table Generator", description: "Weekly planner with editable subjects and timing.", icon: Calendar, path: "/tools/time-table", category: "Core Tools" },
    { title: "PDF Tools", description: "Merge and split PDF files easily.", icon: Layers, path: "/tools/pdf-tools", category: "Core Tools" },
    
    // Advanced Tools
    { title: "ID Card Maker", description: "Generate printable ID cards for school or office.", icon: FilePlus, path: "/tools/id-card-maker", category: "Advanced Tools" },
    { title: "Certificate Generator", description: "Custom certificate design for courses and events.", icon: Award, path: "/tools/certificate-generator", category: "Advanced Tools" },
    { title: "Marksheet Generator", description: "Auto calculate percentage and generate marksheets.", icon: GraduationCap, path: "/tools/marksheet-generator", category: "Advanced Tools" },
    { title: "Letter Generator", description: "Ready formats for leave applications and letters.", icon: FileEdit, path: "/tools/letter-generator", category: "Advanced Tools" },
    { title: "Question Paper Generator", description: "Create professional exam papers with auto-formatting.", icon: FileText, path: "/tools/question-paper", category: "Advanced Tools" },
    
    // AI Features
    { title: "AI Photo Enhancer", description: "Improve image quality from blur to HD using AI.", icon: ImageIcon, path: "/tools/photo-enhancer", category: "AI Features", isAI: true },
    { title: "Background Remover", description: "Remove image background instantly with AI.", icon: Scissors, path: "/tools/background-remover", category: "AI Features", isAI: true },
    { title: "Signature Maker", description: "Draw or type signature and download as PNG.", icon: Signature, path: "/tools/signature-maker", category: "AI Features" },
    { title: "AI Resume Improver", description: "Improve your resume content using AI suggestions.", icon: FileSignature, path: "/tools/resume-improver", category: "AI Features", isAI: true },
    
    // Student Features
    { title: "AI Notes Generator", description: "Generate short notes on any topic instantly.", icon: Sparkles, path: "/tools/ai-notes", category: "Student Features", isAI: true },
    { title: "Quiz Generator", description: "Generate MCQ quizzes for any subject.", icon: CheckSquare, path: "/tools/quiz-generator", category: "Student Features", isAI: true },
    { title: "Exam Countdown", description: "Track your exam dates with a live countdown.", icon: Clock, path: "/tools/exam-countdown", category: "Student Features" },
  ];

  const categories = ['All', 'Core Tools', 'Advanced Tools', 'AI Features', 'Student Features'];

  const filteredTools = allTools.filter(tool => {
    const matchesSearch = tool.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || tool.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const suggestions = searchQuery.length > 0 
    ? allTools.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">All Study Tools</h1>
        <p className="text-slate-600 max-w-2xl mx-auto mb-8">
          Browse our comprehensive collection of free digital tools designed specifically for Indian students and educators.
        </p>
        {!user && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center space-x-3 bg-amber-50 border border-amber-100 px-6 py-3 rounded-2xl text-amber-700"
          >
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-bold">Login required to use any tool</span>
            <button 
              onClick={loginWithGoogle}
              className="bg-amber-500 text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-amber-600 transition-all"
            >
              Login Now
            </button>
          </motion.div>
        )}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between">
        <div ref={searchRef} className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search for a tool..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            className="w-full pl-12 pr-12 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => {setSearchQuery(''); setShowSuggestions(false);}}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Autocomplete Suggestions */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="p-2">
                  <p className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Suggestions</p>
                  {suggestions.map((tool) => (
                    <button
                      key={tool.path}
                      onClick={() => {
                        navigate(tool.path);
                        setShowSuggestions(false);
                      }}
                      className="w-full flex items-center p-3 hover:bg-slate-50 rounded-xl transition-all group text-left"
                    >
                      <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center mr-3 group-hover:bg-primary/10 transition-colors">
                        <tool.icon className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{tool.title}</p>
                        <p className="text-[10px] text-slate-500">{tool.category}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 w-full md:w-auto scrollbar-hide">
          <Filter className="text-slate-400 w-5 h-5 mr-2 shrink-0" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                activeCategory === cat 
                ? 'bg-primary text-white shadow-md shadow-primary/20' 
                : 'bg-white text-slate-600 border border-slate-200 hover:border-primary hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Grid */}
      <AnimatePresence mode="popLayout">
        {filteredTools.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {filteredTools.map((tool, index) => (
              <motion.div
                layout
                key={tool.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <ToolCard {...tool} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200"
          >
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="text-slate-400 w-8 h-8" />
            </div>
            <h3 className="text-xl font-display font-bold text-slate-900 mb-2">No tools found</h3>
            <p className="text-slate-500">Try adjusting your search or filters to find what you're looking for.</p>
            <button 
              onClick={() => {setSearchQuery(''); setActiveCategory('All');}}
              className="mt-6 text-primary font-bold hover:underline"
            >
              Clear all filters
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
