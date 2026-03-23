import { useState } from 'react';
import { Calendar, Download, Plus, Trash2, Clock } from 'lucide-react';
import { generatePdf } from '../utils/pdf';

export default function TimeTable() {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const [schedule, setSchedule] = useState<any>(
    days.reduce((acc, day) => ({ ...acc, [day]: [{ time: '09:00 AM', subject: '' }] }), {})
  );

  const addSlot = (day: string) => {
    setSchedule({
      ...schedule,
      [day]: [...schedule[day], { time: '', subject: '' }]
    });
  };

  const removeSlot = (day: string, index: number) => {
    setSchedule({
      ...schedule,
      [day]: schedule[day].filter((_: any, i: number) => i !== index)
    });
  };

  const updateSlot = (day: string, index: number, field: string, value: string) => {
    const newDaySchedule = [...schedule[day]];
    newDaySchedule[index][field] = value;
    setSchedule({ ...schedule, [day]: newDaySchedule });
  };

  const handleDownload = () => {
    generatePdf('timetable-preview', 'weekly-timetable');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Weekly Time Table Generator</h1>
        <p className="text-slate-500">Plan your week effectively with a custom study schedule.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Editor */}
        <div className="lg:col-span-1 space-y-6 max-h-[800px] overflow-y-auto pr-2 scrollbar-hide">
          {days.map(day => (
            <div key={day} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">{day}</h3>
                <button onClick={() => addSlot(day)} className="text-primary font-bold text-xs flex items-center hover:underline">
                  <Plus className="w-3 h-3 mr-1" /> Add Slot
                </button>
              </div>
              <div className="space-y-3">
                {schedule[day].map((slot: any, i: number) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input 
                      type="text"
                      placeholder="9:00 AM"
                      className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                      value={slot.time}
                      onChange={(e) => updateSlot(day, i, 'time', e.target.value)}
                    />
                    <input 
                      type="text"
                      placeholder="Subject"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                      value={slot.subject}
                      onChange={(e) => updateSlot(day, i, 'subject', e.target.value)}
                    />
                    <button onClick={() => removeSlot(day, i)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button 
            onClick={handleDownload}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center"
          >
            <Download className="w-5 h-5 mr-2" /> Download PDF
          </button>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="bg-slate-200 p-8 rounded-[2.5rem] min-h-[600px] overflow-x-auto">
            <div 
              id="timetable-preview"
              className="bg-white shadow-2xl min-w-[800px] p-10 text-slate-800"
            >
              <div className="text-center mb-10">
                <h2 className="text-2xl font-display font-bold text-primary uppercase tracking-widest">Weekly Study Schedule</h2>
                <p className="text-slate-400 text-sm mt-1">Organized for Academic Excellence</p>
              </div>

              <div className="grid grid-cols-6 gap-4">
                {days.map(day => (
                  <div key={day} className="space-y-4">
                    <div className="bg-slate-900 text-white text-center py-2 rounded-lg font-bold text-xs uppercase tracking-wider">
                      {day.substring(0, 3)}
                    </div>
                    <div className="space-y-2">
                      {schedule[day].map((slot: any, i: number) => (
                        <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100 min-h-[80px] flex flex-col justify-center text-center">
                          <div className="text-[10px] font-bold text-primary mb-1 flex items-center justify-center">
                            <Clock className="w-3 h-3 mr-1" /> {slot.time || '--:--'}
                          </div>
                          <div className="text-xs font-bold text-slate-700 leading-tight">
                            {slot.subject || '---'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <span>Study Tools Hub</span>
                <span>Generated on {new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
