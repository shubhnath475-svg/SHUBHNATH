import { LucideIcon, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
  category: string;
  isNew?: boolean;
  isAI?: boolean;
}

export default function ToolCard({ title, description, icon: Icon, path, category, isNew, isAI }: ToolCardProps) {
  const { user } = useFirebase();

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm card-hover flex flex-col h-full relative overflow-hidden"
    >
      {!user && (
        <div className="absolute top-0 right-0 bg-slate-100 text-slate-400 text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center space-x-1">
          <Lock className="w-3 h-3" />
          <span>Login Required</span>
        </div>
      )}
      {isNew && user && (
        <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
          New
        </div>
      )}
      {isAI && (
        <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center space-x-1">
          <span>AI</span>
        </div>
      )}
      
      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      
      <div className="flex-1">
        <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2 block">{category}</span>
        <h3 className="text-lg font-display font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">
          {description}
        </p>
      </div>
      
      <Link
        to={path}
        className="inline-flex items-center text-primary font-bold text-sm hover:underline group"
      >
        Open Tool
        <svg className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </motion.div>
  );
}
