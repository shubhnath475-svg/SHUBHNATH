import { ArrowRight, Sparkles, FileText, Camera, Shield, Zap, GraduationCap, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import ToolCard from '../components/ToolCard';
import { useFirebase } from '../context/FirebaseContext';

export default function Home() {
  const { notices } = useFirebase();

  const featuredTools = [
    {
      title: "Resume Builder",
      description: "Create a professional resume in minutes with our easy-to-use templates.",
      icon: FileText,
      path: "/tools/resume-builder",
      category: "Career",
      isNew: false
    },
    {
      title: "Passport Photo Maker",
      description: "Generate multiple passport size photos on an A4 sheet ready for print.",
      icon: Camera,
      path: "/tools/photo-maker",
      category: "Utility",
      isNew: true
    },
    {
      title: "AI Notes Generator",
      description: "Enter any topic and get concise, well-structured study notes instantly.",
      icon: Sparkles,
      path: "/tools/ai-notes",
      category: "AI Tool",
      isAI: true
    },
    {
      title: "Admit Card Generator",
      description: "Design and print professional admit cards for your school or coaching center.",
      icon: GraduationCap,
      path: "/tools/admit-card",
      category: "Admin",
      isNew: false
    }
  ];

  const categories = [
    { name: "Core Tools", icon: FileText, count: 5 },
    { name: "Advanced Tools", icon: Shield, count: 4 },
    { name: "AI Features", icon: Sparkles, count: 4 },
    { name: "Student Features", icon: GraduationCap, count: 3 }
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent opacity-70"></div>
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-bold rounded-full mb-6">
              All-in-One Student Toolkit
            </span>
            <motion.h1 
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="text-5xl md:text-7xl font-display font-bold text-slate-900 mb-8 leading-tight cursor-default"
            >
              Empower Your Studies with <br />
              <span className="text-primary">Digital Excellence</span>
            </motion.h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-12 leading-relaxed">
              Study Tools Hub provides every essential tool an Indian student needs—from resume builders to AI-powered notes. Fast, free, and mobile-friendly.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/tools"
                className="w-full sm:w-auto px-8 py-4 bg-primary text-white rounded-xl font-bold text-lg hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center"
              >
                Explore Tools
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all"
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Notice Board */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8">
          <div className="flex items-center space-x-4 shrink-0">
            <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center">
              <Bell className="w-7 h-7 text-accent" />
            </div>
            <div>
              <h3 className="text-xl font-display font-bold">Notice Board</h3>
              <p className="text-slate-500 text-sm">Latest updates & news</p>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative h-8">
            <div className="flex animate-marquee whitespace-nowrap space-x-12 absolute inset-0 items-center">
              {notices.length > 0 ? notices.map((notice, i) => (
                <span key={i} className="text-slate-700 font-medium">
                  🚀 {notice.content}
                </span>
              )) : (
                <>
                  <span className="text-slate-700 font-medium">🚀 New AI Resume Improver tool launched! Try it now.</span>
                  <span className="text-slate-700 font-medium">📅 Board Exam 2026 countdown timers updated.</span>
                  <span className="text-slate-700 font-medium">📝 Free Leave Application templates added to Letter Generator.</span>
                  <span className="text-slate-700 font-medium">🎓 50,000+ students joined Study Tools Hub this month!</span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Featured Tools</h2>
            <p className="text-slate-500">The most used tools by our community</p>
          </div>
          <Link to="/tools" className="text-primary font-bold hover:underline hidden md:block">
            View all 20+ tools
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredTools.map((tool, index) => (
            <ToolCard key={index} {...tool} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-slate-900 py-24 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Explore by Category</h2>
            <p className="text-slate-400">Find exactly what you need to succeed</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {categories.map((cat, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                className="bg-slate-800/50 p-8 rounded-3xl border border-slate-700 hover:border-primary transition-all group"
              >
                <cat.icon className="w-10 h-10 text-primary mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-display font-bold mb-2">{cat.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{cat.count} tools available</p>
                <Link to="/tools" className="text-primary font-bold text-sm flex items-center">
                  Browse Category <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-display font-bold text-primary mb-2">100k+</div>
            <div className="text-slate-500 text-sm font-medium uppercase tracking-wider">Active Users</div>
          </div>
          <div>
            <div className="text-4xl font-display font-bold text-primary mb-2">20+</div>
            <div className="text-slate-500 text-sm font-medium uppercase tracking-wider">Free Tools</div>
          </div>
          <div>
            <div className="text-4xl font-display font-bold text-primary mb-2">1M+</div>
            <div className="text-slate-500 text-sm font-medium uppercase tracking-wider">Downloads</div>
          </div>
          <div>
            <div className="text-4xl font-display font-bold text-primary mb-2">4.9/5</div>
            <div className="text-slate-500 text-sm font-medium uppercase tracking-wider">User Rating</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
          
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-8 relative z-10">
            Ready to boost your productivity?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-12 max-w-2xl mx-auto relative z-10">
            Join thousands of Indian students who are already using Study Tools Hub to simplify their academic life.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              to="/register"
              className="w-full sm:w-auto px-10 py-4 bg-white text-primary rounded-xl font-bold text-lg hover:bg-slate-50 transition-all"
            >
              Get Started Now
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto px-10 py-4 bg-primary-foreground/10 text-white border border-white/20 rounded-xl font-bold text-lg hover:bg-white/20 transition-all"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
