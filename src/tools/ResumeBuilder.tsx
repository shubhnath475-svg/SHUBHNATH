import { useState, useCallback, useEffect } from 'react';
import { 
  FileText, Download, Plus, Trash2, User, GraduationCap, 
  Briefcase, Code, Camera, Sparkles, Layout, Check, 
  ChevronRight, Type, Palette, Wand2, Crown, Lock, X,
  Mail, Phone, MapPin
} from 'lucide-react';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type TemplateId = 'basic' | 'modern' | 'professional' | 'executive' | 'minimalist' | 'creative' | 'modern_v2';

interface TemplateMetadata {
  id: TemplateId;
  name: string;
  icon: any;
  isPremium: boolean;
  price: number;
  preview: string;
}

export default function ResumeBuilder() {
  const { user, recordDownload } = useFirebase();
  const [personal, setPersonal] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    address: '', 
    summary: '',
    photo: null as string | null,
    jobTitle: ''
  });
  const [education, setEducation] = useState([{ school: '', degree: '', year: '' }]);
  const [experience, setExperience] = useState([{ company: '', role: '', duration: '', desc: '' }]);
  const [skills, setSkills] = useState(['']);
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('basic');
  const [themeColor, setThemeColor] = useState('#2563eb');
  const [isImproving, setIsImproving] = useState<string | null>(null);
  const [unlockedTemplates, setUnlockedTemplates] = useState<TemplateId[]>(['basic']);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedTemplateToUnlock, setSelectedTemplateToUnlock] = useState<TemplateMetadata | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'ready' | 'missing_key' | 'loading_sdk'>('loading_sdk');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [isPrintMode, setIsPrintMode] = useState(false);

  useEffect(() => {
    const checkStatus = () => {
      const key = (process.env as any).VITE_RAZORPAY_KEY_ID || 
                  (import.meta as any).env.VITE_RAZORPAY_KEY_ID || 
                  (window as any).VITE_RAZORPAY_KEY_ID;
      
      if (typeof window.Razorpay === 'undefined') {
        setPaymentStatus('loading_sdk');
      } else if (!key || key === 'YOUR_RAZORPAY_KEY_ID') {
        setPaymentStatus('missing_key');
      } else {
        setPaymentStatus('ready');
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('unlocked_templates');
    if (saved) {
      setUnlockedTemplates(JSON.parse(saved));
    }
  }, []);

  const saveUnlocked = (templates: TemplateId[]) => {
    localStorage.setItem('unlocked_templates', JSON.stringify(templates));
    setUnlockedTemplates(templates);
  };

  const handleDownload = async () => {
    try {
      const elementId = showPrintPreview ? 'print-content' : 'resume-preview';
      const element = document.getElementById(elementId);
      if (!element) return;
      
      await generatePdf(elementId, personal.name || 'resume');
      
      if (user) {
        await recordDownload(`resume_builder_${activeTemplate}`);
      }
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const colors = [
    { name: 'Blue', value: '#2563eb' },
    { name: 'Emerald', value: '#059669' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Amber', value: '#d97706' },
    { name: 'Violet', value: '#7c3aed' },
    { name: 'Slate', value: '#475569' },
  ];

  const addEducation = () => setEducation([...education, { school: '', degree: '', year: '' }]);
  const addExperience = () => setExperience([...experience, { company: '', role: '', duration: '', desc: '' }]);
  const addSkill = () => setSkills([...skills, '']);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setPersonal({...personal, photo: event.target?.result as string});
      reader.readAsDataURL(file);
    }
  };

  const removeBackground = () => {
    if (!personal.photo) return;
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = personal.photo;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Simple color-based background removal (removes white/near-white)
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // If the pixel is very bright (near white), make it transparent
        if (r > 220 && g > 220 && b > 220) {
          data[i + 3] = 0;
        }
      }
      
      ctx.putImageData(imageData, 0, 0);
      setPersonal({ ...personal, photo: canvas.toDataURL() });
      alert("AI Background removal complete! (Optimized for light backgrounds)");
    };
  };

  const improveWithAI = async (type: 'summary' | 'experience', index?: number) => {
    setIsImproving(type + (index !== undefined ? index : ''));
    try {
      let prompt = "";
      if (type === 'summary') {
        prompt = `Improve this professional resume summary for a ${personal.jobTitle || 'professional'}: "${personal.summary}". Make it concise, impactful, and modern. Return only the improved text.`;
      } else if (type === 'experience' && index !== undefined) {
        prompt = `Improve this job description for the role of ${experience[index].role} at ${experience[index].company}: "${experience[index].desc}". Use action verbs and highlight achievements. Return only the improved text.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const improvedText = response.text?.trim() || "";
      
      if (type === 'summary') {
        setPersonal(prev => ({ ...prev, summary: improvedText }));
      } else if (type === 'experience' && index !== undefined) {
        const newExp = [...experience];
        newExp[index].desc = improvedText;
        setExperience(newExp);
      }
    } catch (error) {
      console.error("AI Improvement failed:", error);
    } finally {
      setIsImproving(null);
    }
  };

  const renderActiveTemplate = (isPrintView = false) => {
    const containerClasses = `w-full h-full bg-white ${isPrintView ? 'shadow-inner border border-slate-300' : 'shadow-2xl overflow-hidden'}`;
    const paddingClasses = isPrintView ? "p-12" : "p-8";

    return (
      <div id={isPrintView ? "print-content" : "resume-preview"} className={containerClasses}>
        {/* Basic Template */}
        {activeTemplate === 'basic' && (
          <div className={`flex flex-col h-full ${paddingClasses} space-y-6`}>
            <div className="text-center space-y-2 border-b-2 pb-6" style={{ borderColor: themeColor }}>
              <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-tighter">{personal.name || 'Your Name'}</h1>
              <div className="flex flex-wrap justify-center gap-4 text-[10px] text-slate-500 font-medium">
                <span>{personal.email}</span>
                <span>•</span>
                <span>{personal.phone}</span>
                <span>•</span>
                <span>{personal.address}</span>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-8 flex-1 overflow-hidden">
              <div className="col-span-12 space-y-6">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-3 pb-1 border-b" style={{ color: themeColor, borderColor: themeColor }}>Summary</h3>
                  <p className="text-[10px] leading-relaxed text-slate-600">{personal.summary}</p>
                </section>
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-3 pb-1 border-b" style={{ color: themeColor, borderColor: themeColor }}>Experience</h3>
                  <div className="space-y-4">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between items-baseline">
                          <h4 className="text-[11px] font-bold text-slate-900">{exp.role}</h4>
                          <span className="text-[9px] text-slate-400">{exp.duration}</span>
                        </div>
                        <p className="text-[10px] font-medium italic text-slate-500">{exp.company}</p>
                        <p className="text-[10px] leading-relaxed text-slate-600">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
                <div className="grid grid-cols-2 gap-8">
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-3 pb-1 border-b" style={{ color: themeColor, borderColor: themeColor }}>Education</h3>
                    <div className="space-y-3">
                      {education.map((edu, i) => (
                        <div key={i} className="space-y-0.5">
                          <h4 className="text-[10px] font-bold text-slate-900">{edu.degree}</h4>
                          <p className="text-[9px] text-slate-500">{edu.school} • {edu.year}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-3 pb-1 border-b" style={{ color: themeColor, borderColor: themeColor }}>Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s, i) => (
                        <span key={i} className="text-[10px] text-slate-600">• {s}</span>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Minimalist Template */}
        {activeTemplate === 'minimalist' && (
          <div className={`flex flex-col h-full ${paddingClasses} space-y-10`}>
            <div className="flex justify-between items-start border-b border-slate-100 pb-10">
              <div className="space-y-2">
                <h1 className="text-4xl font-light text-slate-900 tracking-tight">{personal.name || 'Your Name'}</h1>
                <p className="text-sm font-medium tracking-widest uppercase" style={{ color: themeColor }}>{personal.jobTitle || 'Professional Title'}</p>
              </div>
              <div className="text-right text-[10px] text-slate-400 space-y-1">
                <p>{personal.email}</p>
                <p>{personal.phone}</p>
                <p>{personal.address}</p>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-12">
              <div className="col-span-8 space-y-10">
                <section>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-slate-300">Experience</h3>
                  <div className="space-y-8">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between items-baseline">
                          <h4 className="text-sm font-medium text-slate-900">{exp.role}</h4>
                          <span className="text-[9px] text-slate-400 font-mono">{exp.duration}</span>
                        </div>
                        <p className="text-[10px] font-medium" style={{ color: themeColor }}>{exp.company}</p>
                        <p className="text-[10px] leading-relaxed text-slate-500 font-light">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div className="col-span-4 space-y-10">
                <section>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-slate-300">Summary</h3>
                  <p className="text-[10px] leading-relaxed text-slate-500 font-light italic">"{personal.summary}"</p>
                </section>
                <section>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-slate-300">Skills</h3>
                  <div className="space-y-2">
                    {skills.map((s, i) => (
                      <div key={i} className="text-[10px] text-slate-600 flex items-center">
                        <div className="w-1 h-1 rounded-full mr-2" style={{ backgroundColor: themeColor }}></div>
                        {s}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Modern Template */}
        {activeTemplate === 'modern' && (
          <div className="flex h-full">
            <div className="w-1/3 p-8 text-white space-y-8" style={{ backgroundColor: themeColor }}>
              <div className="text-center space-y-4">
                {personal.photo && (
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 mx-auto shadow-xl">
                    <img src={personal.photo} className="w-full h-full object-cover" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold leading-tight">{personal.name || 'Your Name'}</h1>
                  <p className="text-[10px] opacity-80 font-medium uppercase tracking-widest">{personal.jobTitle || 'Professional Title'}</p>
                </div>
              </div>
              <div className="space-y-4 text-[10px]">
                <h3 className="font-bold uppercase tracking-widest border-b border-white/20 pb-2">Contact</h3>
                <div className="space-y-2 opacity-90">
                  <p className="flex items-center"><Mail className="w-3 h-3 mr-2" /> {personal.email}</p>
                  <p className="flex items-center"><Phone className="w-3 h-3 mr-2" /> {personal.phone}</p>
                  <p className="flex items-center"><MapPin className="w-3 h-3 mr-2" /> {personal.address}</p>
                </div>
              </div>
              <div className="space-y-4 text-[10px]">
                <h3 className="font-bold uppercase tracking-widest border-b border-white/20 pb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span key={i} className="px-2 py-1 bg-white/10 rounded-lg backdrop-blur-sm">{s}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className={`flex-1 ${paddingClasses} space-y-8 bg-white`}>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: themeColor }}>
                  <User className="w-4 h-4 mr-2" /> About Me
                </h3>
                <p className="text-[10px] leading-relaxed text-slate-600">{personal.summary}</p>
              </section>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: themeColor }}>
                  <Briefcase className="w-4 h-4 mr-2" /> Experience
                </h3>
                <div className="space-y-6">
                  {experience.map((exp, i) => (
                    <div key={i} className="relative pl-4 border-l-2" style={{ borderColor: themeColor + '33' }}>
                      <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></div>
                      <div className="flex justify-between items-baseline mb-1">
                        <h4 className="text-[11px] font-bold text-slate-900">{exp.role}</h4>
                        <span className="text-[9px] text-slate-400 font-medium">{exp.duration}</span>
                      </div>
                      <p className="text-[10px] font-bold mb-2" style={{ color: themeColor }}>{exp.company}</p>
                      <p className="text-[10px] leading-relaxed text-slate-500">{exp.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center" style={{ color: themeColor }}>
                  <GraduationCap className="w-4 h-4 mr-2" /> Education
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {education.map((edu, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <h4 className="text-[10px] font-bold text-slate-900">{edu.degree}</h4>
                      <p className="text-[9px] text-slate-500">{edu.school}</p>
                      <p className="text-[8px] font-bold mt-1" style={{ color: themeColor }}>{edu.year}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* Professional Template */}
        {activeTemplate === 'professional' && (
          <div className={`flex flex-col h-full ${paddingClasses} space-y-8`}>
            <div className="flex items-center gap-8 border-b-4 pb-8" style={{ borderColor: themeColor }}>
              {personal.photo && (
                <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-lg rotate-3">
                  <img src={personal.photo} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{personal.name || 'Your Name'}</h1>
                <p className="text-lg font-medium" style={{ color: themeColor }}>{personal.jobTitle || 'Professional Title'}</p>
                <div className="flex gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  <span>{personal.email}</span>
                  <span>•</span>
                  <span>{personal.phone}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-8 space-y-8">
                <section>
                  <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center">
                    <div className="w-8 h-1 mr-3" style={{ backgroundColor: themeColor }}></div> Experience
                  </h3>
                  <div className="space-y-8">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-bold text-slate-900">{exp.role}</h4>
                          <span className="px-2 py-1 bg-slate-100 rounded text-[9px] font-bold text-slate-500">{exp.duration}</span>
                        </div>
                        <p className="text-[11px] font-bold" style={{ color: themeColor }}>{exp.company}</p>
                        <p className="text-[10px] leading-relaxed text-slate-600">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div className="col-span-4 space-y-8">
                <section className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: themeColor }}>Summary</h3>
                  <p className="text-[10px] leading-relaxed text-slate-600">{personal.summary}</p>
                </section>
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center">
                    <div className="w-4 h-1 mr-2" style={{ backgroundColor: themeColor }}></div> Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-sm">{s}</span>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Executive Template */}
        {activeTemplate === 'executive' && (
          <div className="flex flex-col h-full">
            <div className="p-12 text-white flex justify-between items-end" style={{ backgroundColor: themeColor }}>
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tighter">{personal.name || 'Your Name'}</h1>
                <p className="text-sm font-medium uppercase tracking-[0.3em] opacity-80">{personal.jobTitle || 'Professional Title'}</p>
              </div>
              <div className="text-right text-[10px] font-medium opacity-90 space-y-1">
                <p>{personal.email}</p>
                <p>{personal.phone}</p>
                <p>{personal.address}</p>
              </div>
            </div>
            <div className={`flex-1 ${paddingClasses} grid grid-cols-12 gap-12 bg-white`}>
              <div className="col-span-4 space-y-10">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-2 border-b-2" style={{ color: themeColor, borderColor: themeColor + '33' }}>Expertise</h3>
                  <div className="space-y-4">
                    {skills.map((s, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-[9px] font-bold uppercase">
                          <span>{s}</span>
                          <span style={{ color: themeColor }}>90%</span>
                        </div>
                        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ backgroundColor: themeColor, width: '90%' }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-2 border-b-2" style={{ color: themeColor, borderColor: themeColor + '33' }}>Education</h3>
                  <div className="space-y-4">
                    {education.map((edu, i) => (
                      <div key={i} className="space-y-1">
                        <h4 className="text-[10px] font-bold text-slate-900">{edu.degree}</h4>
                        <p className="text-[9px] text-slate-500">{edu.school}</p>
                        <p className="text-[8px] font-bold" style={{ color: themeColor }}>{edu.year}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div className="col-span-8 space-y-10">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-2 border-b-2" style={{ color: themeColor, borderColor: themeColor + '33' }}>Executive Summary</h3>
                  <p className="text-[10px] leading-relaxed text-slate-600 font-medium">{personal.summary}</p>
                </section>
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 pb-2 border-b-2" style={{ color: themeColor, borderColor: themeColor + '33' }}>Professional Experience</h3>
                  <div className="space-y-8">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[11px] font-bold text-slate-900 uppercase">{exp.role}</h4>
                          <span className="text-[9px] font-bold text-slate-400">{exp.duration}</span>
                        </div>
                        <p className="text-[10px] font-bold" style={{ color: themeColor }}>{exp.company}</p>
                        <p className="text-[10px] leading-relaxed text-slate-500">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Creative Template */}
        {activeTemplate === 'creative' && (
          <div className="flex flex-col h-full bg-slate-900">
            <div className="p-12 flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32" style={{ backgroundColor: themeColor + '33' }}></div>
              <div className="relative z-10 space-y-2">
                <h1 className="text-5xl font-black text-white tracking-tighter italic">{personal.name || 'Your Name'}</h1>
                <p className="text-sm font-bold uppercase tracking-[0.4em]" style={{ color: themeColor }}>{personal.jobTitle || 'Professional Title'}</p>
              </div>
              {personal.photo && (
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 shadow-2xl relative z-10" style={{ borderColor: themeColor }}>
                  <img src={personal.photo} className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <div className={`flex-1 ${paddingClasses} grid grid-cols-12 gap-12 bg-white rounded-t-[3rem]`}>
              <div className="col-span-12">
                <p className="text-lg font-medium text-slate-400 leading-relaxed italic mb-12">"{personal.summary}"</p>
              </div>
              <div className="col-span-7 space-y-12">
                <section>
                  <h3 className="text-xl font-black uppercase tracking-tighter mb-8 italic flex items-center">
                    <span className="w-12 h-2 mr-4" style={{ backgroundColor: themeColor }}></span> Experience
                  </h3>
                  <div className="space-y-10">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-lg font-bold text-slate-900">{exp.role}</h4>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">{exp.duration}</span>
                        </div>
                        <p className="text-sm font-bold" style={{ color: themeColor }}>{exp.company}</p>
                        <p className="text-xs leading-relaxed text-slate-500">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div className="col-span-5 space-y-12">
                <section>
                  <h3 className="text-xl font-black uppercase tracking-tighter mb-8 italic flex items-center">
                    <span className="w-8 h-2 mr-4" style={{ backgroundColor: themeColor }}></span> Skills
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {skills.map((s, i) => (
                      <span key={i} className="px-4 py-2 bg-slate-900 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:scale-110 transition-all cursor-default" style={{ backgroundColor: i % 2 === 0 ? themeColor : '#0f172a' }}>{s}</span>
                    ))}
                  </div>
                </section>
                <section>
                  <h3 className="text-xl font-black uppercase tracking-tighter mb-8 italic flex items-center">
                    <span className="w-8 h-2 mr-4" style={{ backgroundColor: themeColor }}></span> Contact
                  </h3>
                  <div className="space-y-4 text-sm font-bold text-slate-400">
                    <p className="hover:text-slate-900 transition-colors">{personal.email}</p>
                    <p className="hover:text-slate-900 transition-colors">{personal.phone}</p>
                    <p className="hover:text-slate-900 transition-colors">{personal.address}</p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Modern V2 Template */}
        {activeTemplate === 'modern_v2' && (
          <div className="flex flex-col h-full bg-slate-50">
            <div className="bg-white p-12 border-b border-slate-100 flex justify-between items-center">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{personal.name || 'Your Name'}</h1>
                <p className="text-sm font-bold uppercase tracking-widest" style={{ color: themeColor }}>{personal.jobTitle || 'Professional Title'}</p>
              </div>
              {personal.photo && (
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-100">
                  <img src={personal.photo} className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            <div className={`flex-1 ${paddingClasses} grid grid-cols-12 gap-12`}>
              <div className="col-span-8 space-y-10">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-slate-400">Experience</h3>
                  <div className="space-y-8">
                    {experience.map((exp, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-bold text-slate-900">{exp.role}</h4>
                          <span className="text-[10px] text-slate-400">{exp.duration}</span>
                        </div>
                        <p className="text-[10px] font-bold" style={{ color: themeColor }}>{exp.company}</p>
                        <p className="text-[10px] leading-relaxed text-slate-500">{exp.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div className="col-span-4 space-y-10">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-slate-400">Contact</h3>
                  <div className="space-y-2 text-[10px] text-slate-600">
                    <p>{personal.email}</p>
                    <p>{personal.phone}</p>
                    <p>{personal.address}</p>
                  </div>
                </section>
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-slate-400">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((s, i) => (
                      <span key={i} className="px-2 py-1 bg-white rounded border border-slate-100 text-[9px] font-bold">{s}</span>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const templates: TemplateMetadata[] = [
    { id: 'basic', name: 'Basic Template', icon: Type, isPremium: false, price: 0, preview: 'https://picsum.photos/seed/basic/200/280' },
    { id: 'minimalist', name: 'Minimalist', icon: Check, isPremium: false, price: 0, preview: 'https://picsum.photos/seed/minimal/200/280' },
    { id: 'modern', name: 'Modern Template', icon: Layout, isPremium: true, price: 20, preview: 'https://picsum.photos/seed/modern/200/280' },
    { id: 'professional', name: 'Professional Template', icon: Palette, isPremium: true, price: 20, preview: 'https://picsum.photos/seed/professional/200/280' },
    { id: 'executive', name: 'Executive Template', icon: Crown, isPremium: true, price: 20, preview: 'https://picsum.photos/seed/executive/200/280' },
    { id: 'creative', name: 'Creative Template', icon: Sparkles, isPremium: true, price: 20, preview: 'https://picsum.photos/seed/creative/200/280' },
    { id: 'modern_v2', name: 'Modern V2', icon: Wand2, isPremium: true, price: 20, preview: 'https://picsum.photos/seed/modern2/200/280' },
  ];

  const handleTemplateSelect = (template: TemplateMetadata) => {
    if (!template.isPremium || unlockedTemplates.includes(template.id)) {
      setActiveTemplate(template.id);
    } else {
      if (!user) {
        alert("Please login to unlock premium templates.");
        return;
      }
      setSelectedTemplateToUnlock(template);
      setShowPaymentModal(true);
    }
  };

  const initiatePayment = () => {
    if (!selectedTemplateToUnlock) return;

    const razorpayKey = (process.env as any).VITE_RAZORPAY_KEY_ID || 
                        (import.meta as any).env.VITE_RAZORPAY_KEY_ID || 
                        (window as any).VITE_RAZORPAY_KEY_ID || 
                        'rzp_test_dummy';

    // If SDK is missing or key is dummy, offer a "Demo Unlock" for convenience
    if (typeof window.Razorpay === 'undefined' || razorpayKey === 'rzp_test_dummy' || razorpayKey === 'YOUR_RAZORPAY_KEY_ID') {
      const isDemo = razorpayKey === 'rzp_test_dummy' || razorpayKey === 'YOUR_RAZORPAY_KEY_ID';
      const message = typeof window.Razorpay === 'undefined' 
        ? "Razorpay SDK is not loading (check your internet or ad-blocker)." 
        : "You haven't configured a real Razorpay Key ID yet.";
      
      const confirmUnlock = window.confirm(`${message}\n\nWould you like to "Demo Unlock" this template for testing purposes? (This simulates a successful payment)`);
      
      if (confirmUnlock) {
        const newUnlocked = [...unlockedTemplates, selectedTemplateToUnlock.id];
        saveUnlocked(newUnlocked);
        setActiveTemplate(selectedTemplateToUnlock.id);
        setShowPaymentModal(false);
        setSelectedTemplateToUnlock(null);
      }
      return;
    }

    const options = {
      key: razorpayKey,
      amount: selectedTemplateToUnlock.price * 100,
      currency: "INR",
      name: "Resume Builder Premium",
      description: `Unlock ${selectedTemplateToUnlock.name}`,
      image: "https://picsum.photos/seed/resume/200/200",
      handler: function (response: any) {
        console.log("Payment Successful:", response.razorpay_payment_id);
        const newUnlocked = [...unlockedTemplates, selectedTemplateToUnlock.id];
        saveUnlocked(newUnlocked);
        setActiveTemplate(selectedTemplateToUnlock.id);
        setShowPaymentModal(false);
        setSelectedTemplateToUnlock(null);
      },
      modal: {
        ondismiss: function() {
          console.log("Payment modal closed by user");
        }
      },
      prefill: {
        name: personal.name || "User",
        email: personal.email || "user@example.com",
        contact: personal.phone || ""
      },
      theme: {
        color: themeColor
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        alert("Payment failed: " + response.error.description);
      });
      rzp.open();
    } catch (err) {
      console.error("Razorpay Error:", err);
      alert("Could not open payment gateway. Please check your API Key format.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <FileText className="w-8 h-8 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">Professional Resume Builder</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Create a job-winning resume in minutes with AI-powered suggestions and modern templates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form Section */}
        <div className="lg:col-span-5 space-y-8">
          {/* Template Selector */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Choose Template</h3>
                <div className="flex items-center">
                  {paymentStatus === 'ready' ? (
                    <span className="text-[8px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full flex items-center">
                      <Check className="w-2 h-2 mr-1" /> Payment Ready
                    </span>
                  ) : paymentStatus === 'missing_key' ? (
                    <span className="text-[8px] font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-full flex items-center">
                      <Lock className="w-2 h-2 mr-1" /> Demo Mode
                    </span>
                  ) : (
                    <span className="text-[8px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-full flex items-center animate-pulse">
                      <Sparkles className="w-2 h-2 mr-1" /> Loading SDK...
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTemplateSelect(t)}
                    className={`relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all overflow-hidden group ${
                      activeTemplate === t.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                    }`}
                    style={activeTemplate === t.id ? { borderColor: themeColor, backgroundColor: `${themeColor}10` } : {}}
                  >
                    {t.isPremium && !unlockedTemplates.includes(t.id) && (
                      <div className="absolute top-2 right-2 z-10">
                        <Lock className="w-4 h-4 text-amber-500" />
                      </div>
                    )}
                    {t.isPremium && (
                      <div className="absolute top-0 left-0 bg-amber-500 text-white text-[8px] font-black uppercase px-2 py-1 rounded-br-lg flex items-center">
                        <Crown className="w-2 h-2 mr-1" /> Premium ₹{t.price}
                      </div>
                    )}
                    <div className="w-full aspect-[1/1.4] rounded-lg overflow-hidden mb-3 border border-slate-200">
                      <img src={t.preview} alt={t.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase ${activeTemplate === t.id ? 'text-primary' : 'text-slate-500'}`} style={activeTemplate === t.id ? { color: themeColor } : {}}>
                      {t.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Theme Color</h3>
              <div className="flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setThemeColor(c.value)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      themeColor === c.value ? 'border-slate-900 scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Personal Info */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center">
                <User className="w-5 h-5 mr-3 text-primary" /> Personal Details
              </h3>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Profile Photo</label>
                <div className="relative group">
                  <input type="file" onChange={handlePhoto} className="hidden" id="resume-photo" accept="image/*" />
                  <label 
                    htmlFor="resume-photo"
                    className="w-24 h-24 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden"
                  >
                    {personal.photo ? (
                      <img src={personal.photo} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera className="w-6 h-6 text-slate-300 mb-1" />
                        <span className="text-[8px] font-bold text-slate-400 uppercase">Add Photo</span>
                      </>
                    )}
                  </label>
                  {personal.photo && (
                    <button 
                      onClick={removeBackground}
                      className="absolute -bottom-2 -right-2 bg-white shadow-lg rounded-full p-2 text-primary hover:scale-110 transition-all border border-slate-100"
                      title="Remove Background"
                    >
                      <Sparkles className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex-1 grid grid-cols-1 gap-4 w-full pt-6 sm:pt-6">
                <input 
                  placeholder="Full Name" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium"
                  value={personal.name}
                  onChange={(e) => setPersonal({...personal, name: e.target.value})}
                />
                <input 
                  placeholder="Professional Title (e.g. Software Engineer)" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  value={personal.jobTitle}
                  onChange={(e) => setPersonal({...personal, jobTitle: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input 
                placeholder="Email Address" 
                className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                value={personal.email}
                onChange={(e) => setPersonal({...personal, email: e.target.value})}
              />
              <input 
                placeholder="Phone Number" 
                className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                value={personal.phone}
                onChange={(e) => setPersonal({...personal, phone: e.target.value})}
              />
              <input 
                placeholder="Location (City, Country)" 
                className="sm:col-span-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                value={personal.address}
                onChange={(e) => setPersonal({...personal, address: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Professional Summary</label>
                <button 
                  onClick={() => improveWithAI('summary')}
                  disabled={!personal.summary || isImproving === 'summary'}
                  className="text-[10px] font-bold text-primary flex items-center hover:underline disabled:opacity-50"
                >
                  {isImproving === 'summary' ? (
                    <Sparkles className="w-3 h-3 mr-1 animate-pulse" />
                  ) : (
                    <Wand2 className="w-3 h-3 mr-1" />
                  )}
                  AI Improve
                </button>
              </div>
              <textarea 
                placeholder="Briefly describe your professional background and key achievements..." 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none resize-none text-sm min-h-[100px]"
                value={personal.summary}
                onChange={(e) => setPersonal({...personal, summary: e.target.value})}
              />
            </div>
          </div>

          {/* Education */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 flex items-center">
                <GraduationCap className="w-5 h-5 mr-3 text-primary" /> Education
              </h3>
              <button onClick={addEducation} className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <AnimatePresence initial={false}>
              {education.map((edu, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 p-4 bg-slate-50 rounded-2xl relative group"
                >
                  <button 
                    onClick={() => setEducation(education.filter((_, idx) => idx !== i))}
                    className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input 
                      placeholder="School/University" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={edu.school}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[i].school = e.target.value;
                        setEducation(newEdu);
                      }}
                    />
                    <input 
                      placeholder="Degree" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={edu.degree}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[i].degree = e.target.value;
                        setEducation(newEdu);
                      }}
                    />
                    <input 
                      placeholder="Graduation Year" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={edu.year}
                      onChange={(e) => {
                        const newEdu = [...education];
                        newEdu[i].year = e.target.value;
                        setEducation(newEdu);
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Experience */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 flex items-center">
                <Briefcase className="w-5 h-5 mr-3 text-primary" /> Experience
              </h3>
              <button onClick={addExperience} className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <AnimatePresence initial={false}>
              {experience.map((exp, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 p-4 bg-slate-50 rounded-2xl relative group"
                >
                  <button 
                    onClick={() => setExperience(experience.filter((_, idx) => idx !== i))}
                    className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input 
                      placeholder="Company" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={exp.company}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[i].company = e.target.value;
                        setExperience(newExp);
                      }}
                    />
                    <input 
                      placeholder="Job Role" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={exp.role}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[i].role = e.target.value;
                        setExperience(newExp);
                      }}
                    />
                    <input 
                      placeholder="Duration (e.g. 2022 - Present)" 
                      className="px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-sm"
                      value={exp.duration}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[i].duration = e.target.value;
                        setExperience(newExp);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Responsibilities</label>
                      <button 
                        onClick={() => improveWithAI('experience', i)}
                        disabled={!exp.desc || isImproving === 'experience' + i}
                        className="text-[9px] font-bold text-primary flex items-center hover:underline disabled:opacity-50"
                      >
                        {isImproving === 'experience' + i ? (
                          <Sparkles className="w-2.5 h-2.5 mr-1 animate-pulse" />
                        ) : (
                          <Wand2 className="w-2.5 h-2.5 mr-1" />
                        )}
                        AI Improve
                      </button>
                    </div>
                    <textarea 
                      placeholder="Describe your role and key achievements..." 
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none resize-none text-sm min-h-[80px]"
                      value={exp.desc}
                      onChange={(e) => {
                        const newExp = [...experience];
                        newExp[i].desc = e.target.value;
                        setExperience(newExp);
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Skills */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 flex items-center">
                <Code className="w-5 h-5 mr-3 text-primary" /> Skills
              </h3>
              <button onClick={addSkill} className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {skills.map((skill, i) => (
                <div key={i} className="relative group">
                  <input 
                    placeholder="Skill" 
                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none w-32 text-sm font-medium"
                    value={skill}
                    onChange={(e) => {
                      const newSkills = [...skills];
                      newSkills[i] = e.target.value;
                      setSkills(newSkills);
                    }}
                  />
                  <button 
                    onClick={() => setSkills(skills.filter((_, idx) => idx !== i))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setShowPrintPreview(true)}
              className="flex-1 py-5 bg-slate-100 text-slate-600 rounded-[2rem] font-bold hover:bg-slate-200 transition-all flex items-center justify-center group"
            >
              <Layout className="w-5 h-5 mr-2" /> 
              Print Preview
            </button>
            <button 
              onClick={handleDownload}
              className="flex-[2] py-5 bg-primary text-white rounded-[2rem] font-bold hover:bg-secondary shadow-2xl shadow-primary/30 transition-all flex items-center justify-center group"
            >
              <Download className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" /> 
              Download PDF Resume
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-7">
          <div className="sticky top-24">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Live Preview</h3>
              <button 
                onClick={() => setIsPrintMode(!isPrintMode)}
                className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
                  isPrintMode 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {isPrintMode ? 'Exit Print Mode' : 'Print Mode'}
              </button>
            </div>
            <div className={`bg-slate-200 p-8 rounded-[3rem] min-h-[800px] flex justify-center overflow-auto transition-all ${isPrintMode ? 'bg-slate-300' : ''}`}>
              <div className={`w-full max-w-[600px] aspect-[1/1.414] relative group transition-all duration-500 ${isPrintMode ? 'scale-[1.02] shadow-2xl' : ''}`}>
                {renderActiveTemplate(isPrintMode)}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> Modern Layout</span>
              <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> AI Enhanced</span>
              <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> Print Ready PDF</span>
            </div>
          </div>
        </div>
      </div>

      {/* Print Preview Modal */}
      <AnimatePresence>
        {showPrintPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-8"
          >
            <div className="absolute top-8 right-8 flex gap-4">
              <button 
                onClick={handleDownload}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-xl"
                style={{ backgroundColor: themeColor }}
              >
                <Download className="w-5 h-5 mr-2" /> Download PDF
              </button>
              <button 
                onClick={() => setShowPrintPreview(false)}
                className="bg-white/10 text-white p-3 rounded-xl hover:bg-white/20 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="w-full max-w-[800px] h-full flex justify-center items-center"
            >
              <div className="bg-white shadow-2xl w-full aspect-[1/1.414] scale-[0.85] origin-center overflow-hidden">
                {renderActiveTemplate(true)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && selectedTemplateToUnlock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl"
            >
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                  <Crown className="w-10 h-10 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Unlock Premium Template</h3>
                  <p className="text-slate-500">Get lifetime access to the <span className="font-bold text-slate-900">{selectedTemplateToUnlock.name}</span> for just ₹{selectedTemplateToUnlock.price}.</p>
                </div>
                
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">Template Price</span>
                    <span className="font-bold text-slate-900">₹{selectedTemplateToUnlock.price}</span>
                  </div>
                  <div className="h-px bg-slate-200" />
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span className="text-slate-900">Total Amount</span>
                    <span className="text-primary" style={{ color: themeColor }}>₹{selectedTemplateToUnlock.price}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={initiatePayment}
                    className="flex-2 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center"
                    style={{ backgroundColor: themeColor }}
                  >
                    <Check className="w-5 h-5 mr-2" /> Pay Now
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
