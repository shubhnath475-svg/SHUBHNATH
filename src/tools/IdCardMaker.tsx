import { useState } from 'react';
import { FilePlus, Download, User, School, Calendar, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function IdCardMaker() {
  const { user } = useFirebase();
  const [details, setDetails] = useState({
    name: '',
    idNumber: '',
    school: '',
    validUntil: '',
    photo: null as string | null
  });
  const [loading, setLoading] = useState(false);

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

  const handleDownload = async () => {
    setLoading(true);
    try {
      generatePdf('id-card-preview', 'id-card');
      if (user) {
        await recordDownload(user.uid, 'ID Card Maker', 'id_card.pdf');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDetails({
      name: '',
      idNumber: '',
      school: '',
      validUntil: '',
      photo: null
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <FilePlus className="w-8 h-8 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">ID Card Maker</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Create professional, printable ID cards for students or staff instantly with custom photos.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Form Section */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="font-bold text-slate-900 flex items-center">
                <User className="w-5 h-5 mr-2 text-primary" /> 
                Card Details
              </h3>
              <button 
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-red-500 font-bold transition-colors flex items-center"
              >
                <Trash2 className="w-3 h-3 mr-1" /> Reset
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Photo</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handlePhoto} 
                    className="hidden" 
                    id="photo-upload"
                  />
                  <label 
                    htmlFor="photo-upload"
                    className="flex items-center justify-center w-full px-4 py-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer group-hover:border-primary transition-all"
                  >
                    <Upload className="w-5 h-5 mr-2 text-slate-400 group-hover:text-primary" />
                    <span className="text-sm font-medium text-slate-500 group-hover:text-primary">
                      {details.photo ? 'Change Photo' : 'Upload Passport Size Photo'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                <input 
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={details.name}
                  onChange={(e) => setDetails({...details, name: e.target.value})}
                  placeholder="e.g. Shubhnath Kumar"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">ID Number</label>
                  <input 
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={details.idNumber}
                    onChange={(e) => setDetails({...details, idNumber: e.target.value})}
                    placeholder="e.g. STU-2026-001"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Valid Until</label>
                  <input 
                    type="date"
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={details.validUntil}
                    onChange={(e) => setDetails({...details, validUntil: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">School/College Name</label>
                <input 
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={details.school}
                  onChange={(e) => setDetails({...details, school: e.target.value})}
                  placeholder="e.g. Bihar State University"
                />
              </div>
            </div>

            <button 
              onClick={handleDownload}
              disabled={loading}
              className="w-full py-5 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center group disabled:opacity-50"
            >
              <Download className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" /> 
              {loading ? 'Generating...' : 'Download ID Card'}
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className="bg-slate-200 p-8 rounded-[3rem] flex items-center justify-center overflow-hidden min-h-[600px]">
          <div 
            id="id-card-preview"
            className="bg-white w-[320px] h-[480px] rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col relative"
          >
            {/* Design Elements */}
            <div className="absolute top-0 left-0 w-full h-32 bg-primary -skew-y-6 -translate-y-12"></div>
            
            <div className="relative z-10 pt-8 px-6 text-white text-center">
              <h2 className="text-sm font-display font-bold uppercase tracking-wider truncate px-2">
                {details.school || 'INSTITUTE NAME'}
              </h2>
              <p className="text-[10px] font-bold opacity-80 mt-1 tracking-[0.2em]">IDENTITY CARD</p>
            </div>
            
            <div className="flex-1 flex flex-col items-center p-8 space-y-6 relative z-10">
              <div className="w-36 h-36 bg-white rounded-3xl border-4 border-white shadow-xl overflow-hidden relative group">
                {details.photo ? (
                  <img src={details.photo} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-200">
                    <User className="w-20 h-20" />
                  </div>
                )}
              </div>
              
              <div className="text-center space-y-1">
                <h3 className="text-2xl font-display font-bold text-slate-900 tracking-tight">
                  {details.name || 'STUDENT NAME'}
                </h3>
                <div className="inline-block px-3 py-1 bg-primary/10 rounded-full">
                  <p className="text-primary font-bold text-[10px] uppercase tracking-widest">Student</p>
                </div>
              </div>

              <div className="w-full space-y-4 pt-6">
                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ID Number</span>
                  <span className="text-xs text-slate-900 font-bold">{details.idNumber || '---'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Valid Until</span>
                  <span className="text-xs text-slate-900 font-bold">{details.validUntil || '---'}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-6 text-center border-t border-slate-100 relative">
              <div className="w-20 h-8 bg-slate-200/50 mx-auto rounded-lg mb-2 flex items-center justify-center">
                <Signature className="w-12 h-4 text-slate-300" />
              </div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Authorized Signatory</p>
              
              {/* Bottom Bar */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-primary"></div>
            </div>

            {/* Hologram Effect */}
            <div className="absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-white/20 to-transparent rounded-full blur-sm"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper for Signature icon if not imported
function Signature({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m21 17-2.156-1.835a2 2 0 0 0-2.598 0L11 19.667" />
      <path d="M3 20h18" />
      <path d="M11 15.5a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z" />
      <path d="M13 12l-1.5-1.5" />
      <path d="M15 10l-1.5-1.5" />
      <path d="M17 8l-1.5-1.5" />
    </svg>
  );
}
