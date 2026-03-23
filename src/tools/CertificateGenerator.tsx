import { useState } from 'react';
import { Award, Download, User, Calendar, BookOpen } from 'lucide-react';
import { generatePdf } from '../utils/pdf';

export default function CertificateGenerator() {
  const [details, setDetails] = useState({
    name: '',
    course: '',
    date: '',
    institute: ''
  });

  const handleDownload = () => {
    generatePdf('certificate-preview', 'certificate');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Award className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Certificate Generator</h1>
        <p className="text-slate-500">Design and generate custom certificates for courses and events.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Recipient Name</label>
              <input 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={details.name}
                onChange={(e) => setDetails({...details, name: e.target.value})}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Course/Event Name</label>
              <input 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={details.course}
                onChange={(e) => setDetails({...details, course: e.target.value})}
                placeholder="Web Development Bootcamp"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Institute Name</label>
              <input 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={details.institute}
                onChange={(e) => setDetails({...details, institute: e.target.value})}
                placeholder="Study Tools Academy"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
              <input 
                type="date"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={details.date}
                onChange={(e) => setDetails({...details, date: e.target.value})}
              />
            </div>
          </div>
          <button 
            onClick={handleDownload}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center"
          >
            <Download className="w-5 h-5 mr-2" /> Download Certificate
          </button>
        </div>

        <div className="bg-slate-200 p-8 rounded-[2.5rem] flex items-center justify-center">
          <div 
            id="certificate-preview"
            className="bg-white w-full max-w-[500px] aspect-[1.414/1] border-[12px] border-double border-primary p-12 text-center text-slate-900 relative"
          >
            <div className="absolute top-4 left-4 right-4 bottom-4 border border-primary/20 pointer-events-none"></div>
            
            <div className="mb-6">
              <Award className="w-12 h-12 text-primary mx-auto mb-2" />
              <h2 className="text-sm font-bold text-primary uppercase tracking-widest">Certificate of Achievement</h2>
            </div>

            <p className="text-xs italic text-slate-500 mb-6">This is to certify that</p>
            
            <h3 className="text-3xl font-display font-bold text-slate-900 mb-6 border-b-2 border-slate-100 inline-block px-8 pb-2">
              {details.name || 'RECIPIENT NAME'}
            </h3>

            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              has successfully completed the requirements for the course
            </p>

            <h4 className="text-xl font-bold text-primary mb-8">
              {details.course || 'COURSE NAME'}
            </h4>

            <div className="flex justify-between items-end mt-12">
              <div className="text-center">
                <p className="text-[10px] font-bold border-b border-slate-900 pb-1 mb-1">{details.date || 'DD/MM/YYYY'}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Date</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold border-b border-slate-900 pb-1 mb-1">{details.institute || 'INSTITUTE NAME'}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase">Institute</p>
              </div>
            </div>

            <div className="absolute bottom-4 right-4 opacity-10">
              <BookOpen className="w-24 h-24 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
