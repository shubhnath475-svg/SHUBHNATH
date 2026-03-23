import { useState } from 'react';
import { FileEdit, Download, FileText, User, MapPin, Calendar } from 'lucide-react';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';

export default function LetterGenerator() {
  const { user } = useFirebase();
  const [activeTemplate, setActiveTemplate] = useState('leave');
  const [details, setDetails] = useState({
    name: '',
    rollNo: '',
    class: '',
    reason: '',
    startDate: '',
    endDate: '',
    to: 'The Principal',
    school: ''
  });

  const templates = [
    { id: 'leave', name: 'Leave Application', icon: FileText },
    { id: 'bonafide', name: 'Bonafide Request', icon: FileEdit },
    { id: 'transfer', name: 'Transfer Certificate', icon: FileText }
  ];

  const handleDownload = async () => {
    generatePdf('letter-preview', `${activeTemplate}-application`);
    
    if (user) {
      const fileName = `${activeTemplate}_application.pdf`;
      await recordDownload(user.uid, 'Letter Generator', fileName);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FileEdit className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Application / Letter Generator</h1>
        <p className="text-slate-500">Quickly generate formal applications and letters for school or college.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">Select Template</h3>
            <div className="space-y-2">
              {templates.map(t => (
                <button 
                  key={t.id}
                  onClick={() => setActiveTemplate(t.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${activeTemplate === t.id ? 'bg-primary text-white shadow-md shadow-primary/20' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <t.icon className="w-5 h-5" />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 mb-4">Letter Details</h3>
            <input 
              placeholder="Your Name" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              value={details.name}
              onChange={(e) => setDetails({...details, name: e.target.value})}
            />
            <input 
              placeholder="Roll Number / ID" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              value={details.rollNo}
              onChange={(e) => setDetails({...details, rollNo: e.target.value})}
            />
            <input 
              placeholder="School/College Name" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
              value={details.school}
              onChange={(e) => setDetails({...details, school: e.target.value})}
            />
            <div className="grid grid-cols-2 gap-4">
              <input 
                type="date"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                value={details.startDate}
                onChange={(e) => setDetails({...details, startDate: e.target.value})}
              />
              <input 
                type="date"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs"
                value={details.endDate}
                onChange={(e) => setDetails({...details, endDate: e.target.value})}
              />
            </div>
            <textarea 
              placeholder="Reason / Purpose" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none resize-none"
              rows={4}
              value={details.reason}
              onChange={(e) => setDetails({...details, reason: e.target.value})}
            />
            <button 
              onClick={handleDownload}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary transition-all flex items-center justify-center"
            >
              <Download className="w-5 h-5 mr-2" /> Download Letter
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="bg-slate-200 p-8 rounded-[2.5rem] min-h-[700px] flex justify-center">
            <div 
              id="letter-preview"
              className="bg-white shadow-2xl w-full max-w-[600px] aspect-[1/1.414] p-16 text-slate-800 font-serif"
            >
              <div className="text-right mb-12">
                <p className="font-bold">Date: {new Date().toLocaleDateString()}</p>
              </div>

              <div className="mb-10">
                <p className="font-bold">To,</p>
                <p className="font-bold">{details.to},</p>
                <p className="font-bold">{details.school || '[School/College Name]'},</p>
                <p className="font-bold">Bihar, India.</p>
              </div>

              <div className="mb-8">
                <p className="font-bold">Subject: <span className="underline">
                  {activeTemplate === 'leave' ? 'Application for Leave of Absence' : 
                   activeTemplate === 'bonafide' ? 'Request for Bonafide Certificate' : 
                   'Request for Transfer Certificate'}
                </span></p>
              </div>

              <div className="space-y-6 leading-relaxed text-justify">
                <p>Respected Sir/Madam,</p>
                
                {activeTemplate === 'leave' ? (
                  <p>
                    I, <b>{details.name || '[Your Name]'}</b>, a student of class <b>{details.class || '[Class]'}</b> with Roll Number <b>{details.rollNo || '[Roll No]'}</b>, 
                    beg to state that I will not be able to attend school from <b>{details.startDate || '[Start Date]'}</b> to <b>{details.endDate || '[End Date]'}</b> 
                    due to <b>{details.reason || '[Reason for leave]'}</b>.
                  </p>
                ) : (
                  <p>
                    I, <b>{details.name || '[Your Name]'}</b>, a student of class <b>{details.class || '[Class]'}</b> with Roll Number <b>{details.rollNo || '[Roll No]'}</b>, 
                    am writing to request a {activeTemplate === 'bonafide' ? 'Bonafide Certificate' : 'Transfer Certificate'} for the purpose of <b>{details.reason || '[Purpose]'}</b>.
                  </p>
                )}

                <p>
                  I request you to kindly grant me {activeTemplate === 'leave' ? 'leave for the mentioned period' : 'the certificate at the earliest'}. 
                  I shall be highly obliged to you for this act of kindness.
                </p>

                <p>Thanking you,</p>
              </div>

              <div className="mt-16">
                <p>Yours obediently,</p>
                <p className="font-bold mt-4">{details.name || '[Your Name]'}</p>
                <p>Roll No: {details.rollNo || '[Roll No]'}</p>
                <p>Class: {details.class || '[Class]'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
