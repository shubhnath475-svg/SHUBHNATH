import { useState, useRef } from 'react';
import { FileText, Download, Plus, Trash2, Settings, Loader2, GripVertical, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';

type QuestionType = 'mcq' | 'short' | 'long';

interface Section {
  id: string;
  name: string;
  type: QuestionType;
}

interface Question {
  id: string;
  sectionId: string;
  type: 'question' | 'page-break';
  text: string;
  options: string[];
  marks: number;
  subQuestions?: string[];
  marksFormat?: string;
}

export default function QuestionPaperGenerator() {
  const { user } = useFirebase();
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'sections' | 'questions'>('details');
  const [template, setTemplate] = useState<'standard' | 'professional'>('standard');
  const [pageSize, setPageSize] = useState<'a4' | 'legal'>('a4');
  
  const [headerDetails, setHeaderDetails] = useState({
    schoolName: "A-1 SHIKSHA KUNJ ACADEMY",
    examName: 'ANNUAL EXAMINATION 2026',
    subject: 'Hindi',
    className: 'Std. 01',
    timeDuration: '3 Hours',
    totalMarks: '100',
    instructions: '1. सभी प्रश्न अनिवार्य हैं।\n2. साफ़ और सुंदर लिखावट में उत्तर दें।',
    logoL: 'https://cdn-icons-png.flaticon.com/512/2913/2913008.png',
    logoR: 'https://cdn-icons-png.flaticon.com/512/2913/2913008.png'
  });

  const [sections, setSections] = useState<Section[]>([
    { id: 's1', name: 'निम्नलिखित प्रश्नों के उत्तर दीजिए |', type: 'short' },
    { id: 's2', name: 'नीचे दिए गए खाली स्थानो को भरे |', type: 'short' },
    { id: 's3', name: 'नीचे दिए गए शब्दो को विलोम शब्द लिखे |', type: 'short' },
  ]);

  const [questions, setQuestions] = useState<Question[]>([
    { 
      id: '1', 
      sectionId: 's1', 
      type: 'question', 
      text: 'निम्नलिखित प्रश्नों के उत्तर दीजिए |', 
      options: [], 
      marks: 20,
      marksFormat: '5*4=20',
      subQuestions: [
        'बालक हाथ जोड़कर किसे प्रणाम कर रहा है ?',
        'हाथी को क्या कहना पसंद है ?',
        'बिल्लियों के क्या नाम थे ?',
        'जीवन के लिए कौन सी तीन चीजे जरूरी है ?'
      ]
    },
    { 
      id: '2', 
      sectionId: 's2', 
      type: 'question', 
      text: 'नीचे दिए गए खाली स्थानो को भरे |', 
      options: [], 
      marks: 10,
      marksFormat: '2*5=10',
      subQuestions: [
        'उन्होंने.......................... मे नर्सिंग की ट्रेनिंग ली |',
        'सर्वप्रथम गुरु जी ने .......................... को बुलाया था |',
        'बहन - भाई की कलाई मे .......................... बाँधेगी |'
      ]
    },
  ]);

  const addSection = () => {
    const newSection: Section = {
      id: `s${Date.now()}`,
      name: `SECTION ${String.fromCharCode(65 + sections.length)}`,
      type: 'short'
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (id: string) => {
    if (sections.length <= 1) return;
    setSections(sections.filter(s => s.id !== id));
    setQuestions(questions.filter(q => q.sectionId !== id));
  };

  const updateSection = (id: string, field: keyof Section, value: any) => {
    setSections(sections.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addQuestion = (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;

    const newQuestion: Question = {
      id: Date.now().toString(),
      sectionId,
      type: 'question',
      text: '',
      options: section.type === 'mcq' ? ['', '', '', ''] : ['', '', '', ''],
      marks: section.type === 'mcq' ? 1 : section.type === 'short' ? 3 : 5,
      subQuestions: [],
      marksFormat: ''
    };
    setQuestions([...questions, newQuestion]);
  };

  const addSubQuestion = (questionId: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        return { ...q, subQuestions: [...(q.subQuestions || []), ''] };
      }
      return q;
    }));
  };

  const removeSubQuestion = (questionId: string, index: number) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newSub = [...(q.subQuestions || [])];
        newSub.splice(index, 1);
        return { ...q, subQuestions: newSub };
      }
      return q;
    }));
  };

  const updateSubQuestion = (questionId: string, index: number, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newSub = [...(q.subQuestions || [])];
        newSub[index] = value;
        return { ...q, subQuestions: newSub };
      }
      return q;
    }));
  };

  const addPageBreak = (sectionId: string) => {
    const newPageBreak: Question = {
      id: Date.now().toString(),
      sectionId,
      type: 'page-break',
      text: '',
      options: [],
      marks: 0
    };
    setQuestions([...questions, newPageBreak]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateQuestion = (id: string, field: keyof Question, value: any) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await generatePdf('question-paper-preview', `${headerDetails.subject}_Question_Paper`, pageSize);
      
      if (user) {
        const fileName = `${headerDetails.subject}_Question_Paper.pdf`;
        await recordDownload(user.uid, 'Question Paper Generator', fileName);
      }
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  // Calculate total marks from questions
  const calculatedTotalMarks = questions.reduce((acc, q) => acc + q.marks, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-primary" />
        </div>
        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-display font-bold text-slate-900 mb-2"
        >
          Question Paper Generator
        </motion.h1>
        <p className="text-slate-500">Create professional, multi-section exam papers in minutes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Template & Page Size Selection */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">टेम्पलेट चुनें (Select Template)</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setTemplate('standard')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${template === 'standard' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary'}`}
                >
                  स्टैंडर्ड (Standard)
                </button>
                <button 
                  onClick={() => setTemplate('professional')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${template === 'professional' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary'}`}
                >
                  प्रोफेशनल (Professional)
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">पेज साइज (Page Size)</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setPageSize('a4')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${pageSize === 'a4' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary'}`}
                >
                  A4 साइज
                </button>
                <button 
                  onClick={() => setPageSize('legal')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${pageSize === 'legal' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary'}`}
                >
                  लीगल साइज
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
            {(['details', 'sections', 'questions'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${
                  activeTab === tab 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {tab === 'details' ? 'हेडर विवरण' : tab === 'sections' ? 'सेक्शन' : 'प्रश्न'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'details' && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4"
              >
                <h3 className="font-bold text-slate-900 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-primary" /> पेपर विवरण (Paper Details)
                </h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">लोगो (बाएं) URL</label>
                      <input 
                        placeholder="लोगो (बाएं) URL" 
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                        value={headerDetails.logoL}
                        onChange={(e) => setHeaderDetails({...headerDetails, logoL: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">लोगो (दाएं) URL</label>
                      <input 
                        placeholder="लोगो (दाएं) URL" 
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                        value={headerDetails.logoR}
                        onChange={(e) => setHeaderDetails({...headerDetails, logoR: e.target.value})}
                      />
                    </div>
                  </div>
                  <input 
                    placeholder="स्कूल / संस्था का नाम" 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-medium"
                    value={headerDetails.schoolName}
                    onChange={(e) => setHeaderDetails({...headerDetails, schoolName: e.target.value})}
                  />
                  <input 
                    placeholder="परीक्षा का नाम (जैसे: वार्षिक परीक्षा 2026)" 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                    value={headerDetails.examName}
                    onChange={(e) => setHeaderDetails({...headerDetails, examName: e.target.value})}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      placeholder="विषय (Subject)" 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={headerDetails.subject}
                      onChange={(e) => setHeaderDetails({...headerDetails, subject: e.target.value})}
                    />
                    <input 
                      placeholder="कक्षा (Class)" 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={headerDetails.className}
                      onChange={(e) => setHeaderDetails({...headerDetails, className: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      placeholder="समय (Duration)" 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={headerDetails.timeDuration}
                      onChange={(e) => setHeaderDetails({...headerDetails, timeDuration: e.target.value})}
                    />
                    <div className="relative">
                      <input 
                        placeholder="कुल अंक (Total Marks)" 
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                        value={headerDetails.totalMarks}
                        onChange={(e) => setHeaderDetails({...headerDetails, totalMarks: e.target.value})}
                      />
                      {calculatedTotalMarks !== Number(headerDetails.totalMarks) && (
                        <span className="absolute -top-2 -right-2 bg-amber-500 text-white text-[10px] px-1.5 rounded-full">
                          योग: {calculatedTotalMarks}
                        </span>
                      )}
                    </div>
                  </div>
                  <textarea 
                    placeholder="सामान्य निर्देश (प्रति पंक्ति एक)" 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm h-32 resize-none"
                    value={headerDetails.instructions}
                    onChange={(e) => setHeaderDetails({...headerDetails, instructions: e.target.value})}
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'sections' && (
              <motion.div
                key="sections"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900">सेक्शन प्रबंधित करें (Manage Sections)</h3>
                  <button 
                    onClick={addSection}
                    className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {sections.map((section, index) => (
                    <div key={section.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">सेक्शन (Section) {index + 1}</span>
                        <button 
                          onClick={() => removeSection(section.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input 
                        placeholder="सेक्शन का नाम (जैसे: निम्नलिखित प्रश्नों के उत्तर दीजिए)" 
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl outline-none text-sm font-bold"
                        value={section.name}
                        onChange={(e) => updateSection(section.id, 'name', e.target.value)}
                      />
                      <select
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl outline-none text-sm"
                        value={section.type}
                        onChange={(e) => updateSection(section.id, 'type', e.target.value as QuestionType)}
                      >
                        <option value="mcq">MCQ टाइप</option>
                        <option value="short">शॉर्ट आंसर टाइप</option>
                        <option value="long">लॉन्ग आंसर टाइप</option>
                      </select>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'questions' && (
              <motion.div
                key="questions"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4"
              >
                <h3 className="font-bold text-slate-900">प्रश्न संपादक (Questions Editor)</h3>
                <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                  {sections.map((section) => (
                    <div key={section.id} className="space-y-3">
                      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <input 
                          className="text-sm font-bold text-slate-700 bg-transparent border-none outline-none focus:ring-2 focus:ring-primary/20 rounded px-1 flex-1"
                          value={section.name}
                          onChange={(e) => updateSection(section.id, 'name', e.target.value)}
                        />
                        <div className="flex space-x-2 ml-2">
                          <button 
                            onClick={() => addQuestion(section.id)}
                            className="flex items-center text-[10px] font-bold text-primary hover:underline bg-white px-2 py-1 rounded-lg border border-slate-200"
                          >
                            <Plus className="w-3 h-3 mr-1" /> प्रश्न (Question)
                          </button>
                          <button 
                            onClick={() => addPageBreak(section.id)}
                            className="flex items-center text-[10px] font-bold text-slate-600 hover:underline bg-white px-2 py-1 rounded-lg border border-slate-200"
                          >
                            <Plus className="w-3 h-3 mr-1" /> पेज ब्रेक
                          </button>
                        </div>
                      </div>
                      <div className="space-y-3 pl-4 border-l-2 border-slate-100">
                        {questions.filter(q => q.sectionId === section.id).map((q, idx) => (
                          <div key={q.id} className={`p-4 bg-white border border-slate-200 rounded-2xl relative group shadow-sm ${q.type === 'page-break' ? 'border-dashed border-primary/50 bg-primary/5' : ''}`}>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {q.type === 'page-break' ? 'PAGE BREAK' : `Q${idx + 1}`}
                              </span>
                              <button 
                                onClick={() => removeQuestion(q.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            {q.type === 'question' ? (
                              <div className="space-y-3">
                                <div className="flex space-x-2">
                                  <textarea
                                    placeholder="प्रश्न का टेक्स्ट यहाँ लिखें..."
                                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm resize-none h-16 font-bold"
                                    value={q.text}
                                    onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                  />
                                  <div className="w-24 space-y-2">
                                    <div className="relative">
                                      <input
                                        type="number"
                                        className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm text-center"
                                        value={q.marks}
                                        onChange={(e) => updateQuestion(q.id, 'marks', Number(e.target.value))}
                                      />
                                      <span className="text-[9px] text-slate-400 block text-center mt-1 uppercase">अंक (Marks)</span>
                                    </div>
                                    {template === 'professional' && (
                                      <div className="relative">
                                        <input
                                          placeholder="5*4=20"
                                          className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-[10px] text-center"
                                          value={q.marksFormat || ''}
                                          onChange={(e) => updateQuestion(q.id, 'marksFormat', e.target.value)}
                                        />
                                        <span className="text-[9px] text-slate-400 block text-center mt-1 uppercase">फॉर्मेट</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Sub-questions for Professional Template */}
                                {template === 'professional' && (
                                  <div className="space-y-2 mt-2">
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase">उप-प्रश्न (Sub-questions)</span>
                                      <button 
                                        onClick={() => addSubQuestion(q.id)}
                                        className="text-[10px] text-primary font-bold hover:underline"
                                      >
                                        + उप-प्रश्न जोड़ें
                                      </button>
                                    </div>
                                    <div className="space-y-2">
                                      {(q.subQuestions || []).map((sub, sIdx) => (
                                        <div key={sIdx} className="flex items-center space-x-2">
                                          <span className="text-[10px] font-bold text-slate-400">({String.fromCharCode(2325 + sIdx)})</span>
                                          <input 
                                            className="flex-1 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
                                            value={sub}
                                            onChange={(e) => updateSubQuestion(q.id, sIdx, e.target.value)}
                                            placeholder="उप-प्रश्न का टेक्स्ट..."
                                          />
                                          <button 
                                            onClick={() => removeSubQuestion(q.id, sIdx)}
                                            className="text-slate-300 hover:text-red-500"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {section.type === 'mcq' && (
                                  <div className="grid grid-cols-2 gap-2">
                                    {q.options.map((opt, optIndex) => (
                                      <div key={optIndex} className="flex items-center space-x-2">
                                        <span className="text-[10px] font-bold text-slate-400">{String.fromCharCode(65 + optIndex)}.</span>
                                        <input
                                          placeholder={`विकल्प ${optIndex + 1}`}
                                          className="flex-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
                                          value={opt}
                                          onChange={(e) => updateOption(q.id, optIndex, e.target.value)}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="py-2 text-center text-[10px] font-bold text-primary/60 uppercase tracking-widest">
                                --- यहाँ से नया पेज शुरू होगा ---
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> पीडीएफ तैयार हो रहा है...</>
            ) : (
              <><Download className="w-5 h-5 mr-2" /> प्रश्न पत्र डाउनलोड करें</>
            )}
          </button>
        </div>

        {/* Right Column: A4 Preview */}
        <div className="lg:col-span-7 bg-slate-200 p-4 md:p-8 rounded-[2.5rem] flex flex-col items-center overflow-y-auto max-h-[1000px]">
          <div className="mb-4 text-xs font-bold text-slate-500 uppercase tracking-widest">A4 प्रिंट प्रीव्यू (A4 Print Preview)</div>
          
          <div 
            id="question-paper-preview"
            className={`bg-white shadow-2xl relative p-[20mm] text-black ${pageSize === 'a4' ? 'w-[210mm] min-h-[297mm]' : 'w-[216mm] min-h-[356mm]'}`}
            style={{ fontFamily: '"Noto Sans Devanagari", "Times New Roman", serif' }}
          >
            {/* Paper Header */}
            {template === 'standard' ? (
              <div className="text-center border-b-2 border-black pb-4 mb-6">
                <h1 className="text-2xl font-bold uppercase tracking-wider mb-1">{headerDetails.schoolName}</h1>
                <h2 className="text-xl font-bold mb-3">{headerDetails.examName}</h2>
                
                <div className="flex justify-between items-end text-sm font-bold">
                  <div className="text-left">
                    <p>Class: {headerDetails.className}</p>
                    <p>Subject: {headerDetails.subject}</p>
                  </div>
                  <div className="text-right">
                    <p>Time: {headerDetails.timeDuration}</p>
                    <p>Max. Marks: {headerDetails.totalMarks}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <img src={headerDetails.logoL} alt="Logo L" className="w-16 h-16 object-contain" referrerPolicy="no-referrer" />
                  <div className="text-center flex-1 px-4">
                    <h1 className="text-3xl font-black uppercase tracking-tighter mb-1 leading-none">{headerDetails.schoolName}</h1>
                    <h2 className="text-xl font-bold underline decoration-2 underline-offset-4">{headerDetails.examName}</h2>
                  </div>
                  <img src={headerDetails.logoR} alt="Logo R" className="w-16 h-16 object-contain" referrerPolicy="no-referrer" />
                </div>
                
                <div className="flex justify-between items-end text-sm font-bold pt-4">
                  <div className="text-left space-y-1">
                    <p>Class – {headerDetails.className}</p>
                    <p>Subject – {headerDetails.subject}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p>Time – {headerDetails.timeDuration}</p>
                    <p>Max. Mark - {headerDetails.totalMarks}</p>
                  </div>
                </div>
                <div className="border-b border-black mt-2"></div>
              </div>
            )}

            {/* General Instructions */}
            {headerDetails.instructions && (
              <div className="mb-6 text-sm">
                <p className="font-bold underline mb-2">General Instructions:</p>
                <div className="whitespace-pre-line pl-4">
                  {headerDetails.instructions}
                </div>
              </div>
            )}

            {/* Questions Content */}
            <div className="space-y-8 text-sm">
              {sections.map((section, sIdx) => {
                const sectionQuestions = questions.filter(q => q.sectionId === section.id);
                if (sectionQuestions.length === 0) return null;

                // Calculate starting question number for this section
                let startNum = 1;
                for(let i = 0; i < sIdx; i++) {
                  startNum += questions.filter(q => q.sectionId === sections[i].id).length;
                }

                return (
                  <div key={section.id}>
                    <h3 className="font-bold text-center underline mb-4 text-base uppercase">{section.name}</h3>
                    <div className="space-y-4">
                      {sectionQuestions.map((q, qIdx) => {
                        if (q.type === 'page-break') {
                          return (
                            <div key={q.id} className="py-8 my-4 border-y border-dashed border-slate-300 relative print:hidden">
                              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                Page Break
                              </span>
                              <div className="html2pdf__page-break"></div>
                            </div>
                          );
                        }

                        // Calculate question number (only for questions, not page breaks)
                        let qNum = startNum;
                        for(let j = 0; j < qIdx; j++) {
                          if (sectionQuestions[j].type === 'question') qNum++;
                        }

                        return (
                          <div key={q.id} className="relative pb-4">
                            <div className="flex gap-2">
                              <span className="font-bold w-8 shrink-0">{String(qNum).padStart(2, '0')}.</span>
                              <div className="flex-1 pr-20"> {/* Space for marks on the right */}
                                <div className="flex justify-between items-start">
                                  <p className={`mb-2 font-bold ${template === 'professional' ? 'underline underline-offset-2' : ''}`}>
                                    {q.text || 'Enter question text...'}
                                  </p>
                                </div>
                                
                                {/* Sub-questions for Professional Template */}
                                {template === 'professional' && q.subQuestions && q.subQuestions.length > 0 && (
                                  <div className="space-y-2 mt-2">
                                    {q.subQuestions.map((sub, sIdx) => (
                                      <div key={sIdx} className="flex gap-2">
                                        <span className="w-8 shrink-0">({String.fromCharCode(2325 + sIdx)})</span>
                                        <p className="flex-1">{sub || 'Sub-question text...'}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {section.type === 'mcq' && (
                                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 pl-2 mt-2">
                                    {q.options.map((opt, optIndex) => (
                                      <div key={optIndex} className="flex">
                                        <span className="mr-2">({String.fromCharCode(97 + optIndex)})</span>
                                        <span>{opt || `Option ${optIndex + 1}`}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            {/* Marks on the right */}
                            <div className="absolute top-0 right-0 font-bold text-sm">
                              {template === 'standard' ? `[${q.marks}]` : (q.marksFormat || q.marks)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* End of paper marker */}
            <div className="mt-12 text-center text-sm font-bold">
              *** END OF PAPER ***
            </div>
          </div>

          <div className="mt-8 text-slate-400 text-xs text-center max-w-md">
            Note: The preview shows a continuous view. When downloading, the content will automatically flow into multiple A4 pages if it exceeds one page.
          </div>
        </div>
      </div>
    </div>
  );
}

