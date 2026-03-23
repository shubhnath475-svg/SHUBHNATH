import { useState } from 'react';
import { Sparkles, FileText, Send, Loader2, Copy, Download, FileSignature, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { improveResume } from '../services/gemini';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function AiResumeImprover() {
  const { user } = useFirebase();
  const [text, setText] = useState('');
  const [improved, setImproved] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleImprove = async () => {
    if (!text) return;
    setLoading(true);
    setImproved('');
    try {
      const result = await improveResume(text);
      setImproved(result || '');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!improved) return;
    navigator.clipboard.writeText(improved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!improved) return;
    generatePdf('improved-resume', 'improved-resume');
    
    if (user) {
      await recordDownload(user.uid, 'AI Resume Improver', 'improved_resume.pdf');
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
          <FileSignature className="w-8 h-8 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">AI Resume Improver</h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Paste your resume text and let our AI suggest professional improvements, better action verbs, and impactful formatting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-primary" /> 
                Original Content
              </h3>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Input</span>
            </div>
            
            <textarea 
              rows={18}
              placeholder="Paste your current resume content here (Experience, Education, Skills, etc.)..."
              className="flex-1 w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm leading-relaxed"
              value={text}
              onChange={(e) => setText(e.target.value)}
            ></textarea>
            
            <button 
              onClick={handleImprove}
              disabled={loading || !text}
              className="w-full mt-6 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50 group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Analyzing & Improving...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                  Improve with AI
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Section */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {improved ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4 h-full flex flex-col"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-slate-900 flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-accent" /> 
                    AI Enhanced Version
                  </h3>
                  <div className="flex space-x-2">
                    <button 
                      onClick={handleCopy}
                      className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center transition-all ${
                        copied 
                        ? 'bg-accent/10 text-accent border border-accent/20' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {copied ? (
                        <><CheckCircle2 className="w-4 h-4 mr-2" /> Copied!</>
                      ) : (
                        <><Copy className="w-4 h-4 mr-2" /> Copy Text</>
                      )}
                    </button>
                    <button 
                      onClick={handleDownload}
                      className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center hover:bg-secondary shadow-lg shadow-primary/10 transition-all"
                    >
                      <Download className="w-4 h-4 mr-2" /> PDF
                    </button>
                  </div>
                </div>
                
                <div className="flex-1 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-auto max-h-[600px] custom-scrollbar">
                  <div id="improved-resume" className="prose prose-slate max-w-none text-sm leading-relaxed">
                    <ReactMarkdown>{improved}</ReactMarkdown>
                  </div>
                </div>
                
                <div className="bg-accent/5 border border-accent/10 rounded-2xl p-4 flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <b>AI Note:</b> I've optimized your bullet points with strong action verbs and quantified achievements where possible. Review the suggestions and adjust any specific details.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6 relative">
                  <Sparkles className="w-10 h-10 text-slate-200" />
                  {loading && (
                    <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-3xl animate-spin"></div>
                  )}
                </div>
                <h3 className="text-xl font-display font-bold text-slate-400 mb-2">
                  {loading ? 'AI is working its magic...' : 'AI Suggestions'}
                </h3>
                <p className="text-slate-400 text-sm max-w-xs mx-auto">
                  {loading 
                    ? 'Analyzing your content and rewriting for maximum impact. This usually takes a few seconds.' 
                    : 'Your improved resume content will appear here after generation. Paste your text on the left to begin.'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
