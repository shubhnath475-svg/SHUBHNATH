import { useState } from 'react';
import { CreditCard, Download, User, School, Calendar, Plus, Trash2, Clock, Upload } from 'lucide-react';
import { generatePdf } from '../utils/pdf';
import { motion, AnimatePresence } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';

interface Subject {
  date: string;
  name: string;
  time: string;
}

export default function AdmitCard() {
  const { user, recordDownload } = useFirebase();
  const [details, setDetails] = useState({
    studentName: '',
    rollNumber: '',
    examName: '',
    centerName: '',
    schoolName: '',
    photo: null as string | null
  });

  const [subjects, setSubjects] = useState<Subject[]>([
    { date: '', name: '', time: '' }
  ]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Photo size should be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => setDetails({...details, photo: event.target?.result as string});
      reader.readAsDataURL(file);
    }
  };

  const addSubject = () => {
    setSubjects([...subjects, { date: '', name: '', time: '' }]);
  };

  const removeSubject = (index: number) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const updateSubject = (index: number, field: keyof Subject, value: string) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = value;
    setSubjects(newSubjects);
  };

  const handleDownload = () => {
    generatePdf('admit-card-preview', 'admit-card');
    if (user) {
      recordDownload('Admit Card Generator');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CreditCard className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Admit Card Generator</h1>
        <p className="text-slate-500">Generate professional admit cards with a detailed exam timetable.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Form Section */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="font-bold text-slate-900 border-b pb-4">Basic Information</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Photo</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handlePhoto} 
                    className="hidden" 
                    id="admit-photo-upload"
                  />
                  <label 
                    htmlFor="admit-photo-upload"
                    className="flex items-center justify-center w-full px-4 py-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer group-hover:border-primary transition-all"
                  >
                    <Upload className="w-4 h-4 mr-2 text-slate-400 group-hover:text-primary" />
                    <span className="text-sm font-medium text-slate-500 group-hover:text-primary">
                      {details.photo ? 'Change Photo' : 'Upload Passport Size Photo'}
                    </span>
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">School/Institute Name</label>
                <input 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={details.schoolName}
                  onChange={(e) => setDetails({...details, schoolName: e.target.value})}
                  placeholder="e.g. Bihar State Education Board"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Name</label>
                <input 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={details.examName}
                  onChange={(e) => setDetails({...details, examName: e.target.value})}
                  placeholder="e.g. Matriculation Examination 2026"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</label>
                <input 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={details.studentName}
                  onChange={(e) => setDetails({...details, studentName: e.target.value})}
                  placeholder="Full Name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Roll Number</label>
                  <input 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={details.rollNumber}
                    onChange={(e) => setDetails({...details, rollNumber: e.target.value})}
                    placeholder="e.g. 26001023"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Exam Center</label>
                  <input 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={details.centerName}
                    onChange={(e) => setDetails({...details, centerName: e.target.value})}
                    placeholder="Center Name"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="font-bold text-slate-900">Exam Timetable</h3>
              <button 
                onClick={addSubject}
                className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-bold hover:bg-primary hover:text-white transition-all flex items-center"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Subject
              </button>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {subjects.map((sub, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-12 gap-3 items-end"
                  >
                    <div className="col-span-3 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Date</label>
                      <input 
                        type="date"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                        value={sub.date}
                        onChange={(e) => updateSubject(index, 'date', e.target.value)}
                      />
                    </div>
                    <div className="col-span-5 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Subject</label>
                      <input 
                        placeholder="e.g. Mathematics"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                        value={sub.name}
                        onChange={(e) => updateSubject(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="col-span-3 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Time</label>
                      <input 
                        placeholder="10:00 AM"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                        value={sub.time}
                        onChange={(e) => updateSubject(index, 'time', e.target.value)}
                      />
                    </div>
                    <div className="col-span-1 pb-1">
                      <button 
                        onClick={() => removeSubject(index)}
                        className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <button 
            onClick={handleDownload}
            className="w-full py-5 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center group"
          >
            <Download className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" /> 
            Download Admit Card
          </button>
        </div>

        {/* Preview Section */}
        <div className="bg-slate-200 p-8 rounded-[3rem] flex items-start justify-center overflow-auto">
          <div 
            id="admit-card-preview"
            className="bg-white w-full max-w-[500px] border-2 border-slate-900 p-8 text-slate-900 font-sans relative shadow-2xl"
          >
            {/* Header */}
            <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
              <h2 className="text-2xl font-display font-bold uppercase tracking-tight">{details.schoolName || 'INSTITUTE NAME'}</h2>
              <p className="text-xs font-bold text-slate-500 uppercase mt-1 tracking-widest">ADMIT CARD / HALL TICKET - 2026</p>
            </div>

            {/* Student Info */}
            <div className="flex justify-between items-start mb-8">
              <div className="space-y-4 flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Student Name</p>
                    <p className="font-bold border-b border-slate-100 pb-1">{details.studentName || 'STUDENT NAME'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Roll Number</p>
                    <p className="font-bold border-b border-slate-100 pb-1">{details.rollNumber || '000000'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Examination</p>
                  <p className="font-bold border-b border-slate-100 pb-1">{details.examName || 'EXAM NAME'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Exam Center</p>
                  <p className="text-xs font-bold">{details.centerName || 'CENTER NAME & ADDRESS'}</p>
                </div>
              </div>
              <div className="w-28 h-32 bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-[10px] text-slate-400 text-center px-2 ml-6 rounded-lg overflow-hidden">
                {details.photo ? (
                  <img src={details.photo} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <User className="w-8 h-8 mb-2 opacity-20" />
                    Affix Recent Passport Size Photo
                  </>
                )}
              </div>
            </div>

            {/* Timetable Section */}
            <div className="mb-8">
              <h4 className="text-xs font-bold uppercase bg-slate-900 text-white px-3 py-1.5 mb-3 inline-block rounded">Examination Timetable</h4>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900">
                    <th className="py-2 text-[10px] font-bold uppercase">Date</th>
                    <th className="py-2 text-[10px] font-bold uppercase">Subject</th>
                    <th className="py-2 text-[10px] font-bold uppercase text-right">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="py-2 text-[11px] font-medium">{sub.date || 'DD/MM/YYYY'}</td>
                      <td className="py-2 text-[11px] font-bold">{sub.name || 'Subject Name'}</td>
                      <td className="py-2 text-[11px] font-medium text-right">{sub.time || '00:00 AM'}</td>
                    </tr>
                  ))}
                  {subjects.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-[10px] text-slate-400 italic">No subjects added</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Instructions */}
            <div className="mb-10 text-[9px] leading-relaxed text-slate-500">
              <p className="font-bold text-slate-900 mb-1 uppercase">Important Instructions:</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Candidates must carry this admit card to the examination hall.</li>
                <li>Reach the exam center at least 30 minutes before the start time.</li>
                <li>No electronic gadgets or mobile phones are allowed inside the hall.</li>
                <li>Follow all instructions given by the invigilator.</li>
              </ul>
            </div>

            {/* Signatures */}
            <div className="flex justify-between items-end mt-12">
              <div className="text-center">
                <div className="w-24 border-b border-slate-900 mb-1"></div>
                <p className="text-[8px] font-bold uppercase">Candidate's Signature</p>
              </div>
              <div className="text-center">
                <div className="w-24 border-b border-slate-900 mb-1"></div>
                <p className="text-[8px] font-bold uppercase">Controller of Exams</p>
              </div>
            </div>

            {/* Decorative Element */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 -z-10 rounded-bl-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
