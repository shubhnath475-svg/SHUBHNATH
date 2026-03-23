import { useState } from 'react';
import { Sparkles, Send, Download, Copy, FileText, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateNotes } from '../services/gemini';
import { generatePdf } from '../utils/pdf';

export default function AiNotes() {
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const result = await generateNotes(topic);
      setNotes(result || '');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    generatePdf('notes-content', `${topic.replace(/\s+/g, '-').toLowerCase()}-notes`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">AI Notes Generator</h1>
        <p className="text-slate-500">Enter any topic and let AI generate comprehensive study notes for you.</p>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text"
              placeholder="Enter topic (e.g. Photosynthesis, Indian Constitution, Quantum Mechanics)"
              className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
            />
            <button 
              onClick={handleGenerate}
              disabled={loading || !topic}
              className="px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
              Generate Notes
            </button>
          </div>
        </div>

        {notes && (
          <div className="space-y-4">
            <div className="flex justify-end space-x-4">
              <button 
                onClick={() => navigator.clipboard.writeText(notes)}
                className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-sm font-bold flex items-center hover:bg-slate-50 transition-all"
              >
                <Copy className="w-4 h-4 mr-2" /> Copy Text
              </button>
              <button 
                onClick={handleDownload}
                className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center hover:bg-secondary transition-all shadow-md shadow-primary/10"
              >
                <Download className="w-4 h-4 mr-2" /> Download PDF
              </button>
            </div>
            
            <div className="bg-white p-10 md:p-16 rounded-[3rem] border border-slate-100 shadow-sm min-h-[600px]">
              <div id="notes-content" className="prose prose-slate max-w-none">
                <ReactMarkdown>{notes}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {!notes && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['History of India', 'Basics of Python', 'Chemical Bonding'].map(suggestion => (
              <button 
                key={suggestion}
                onClick={() => {setTopic(suggestion);}}
                className="p-6 bg-white border border-slate-100 rounded-3xl text-left hover:border-primary transition-all group"
              >
                <FileText className="w-6 h-6 text-slate-300 mb-4 group-hover:text-primary transition-colors" />
                <span className="text-sm font-bold text-slate-700">{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
