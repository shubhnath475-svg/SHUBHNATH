import { useState, useEffect } from 'react';
import { Clock, Calendar, Bell, Plus, Trash2, Timer, User, GraduationCap, Award } from 'lucide-react';
import { format, differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds } from 'date-fns';
import { useFirebase } from '../context/FirebaseContext';

const CircularProgress = ({ value, max, label }: { value: number, max: number, label: string }) => {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, max) / max) * circumference;

  return (
    <div className="flex flex-col items-center justify-center relative w-20 h-20 md:w-24 md:h-24">
      <svg className="w-full h-full -rotate-90 transform">
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="currentColor"
          strokeWidth="6"
          fill="transparent"
          className="text-slate-100"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="currentColor"
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset }}
          strokeLinecap="round"
          className="text-primary transition-all duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg md:text-xl font-display font-bold text-slate-900">{value}</span>
        <span className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
    </div>
  );
};

export default function ExamCountdown() {
  const { user } = useFirebase();
  const [exams, setExams] = useState<any[]>([
    { name: 'CBSE Board Exam', date: '2026-05-15T10:00:00' },
    { name: 'JEE Main 2026', date: '2026-04-20T09:00:00' }
  ]);
  const [newName, setNewName] = useState('');
  const [newDate, setNewDate] = useState('');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const addExam = () => {
    if (!newName || !newDate) return;
    setExams([...exams, { name: newName, date: newDate }]);
    setNewName('');
    setNewDate('');
  };

  const removeExam = (index: number) => {
    setExams(exams.filter((_, i) => i !== index));
  };

  const getTimeRemaining = (targetDate: string) => {
    const target = new Date(targetDate);
    if (target < now) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    
    return {
      days: differenceInDays(target, now),
      hours: differenceInHours(target, now) % 24,
      minutes: differenceInMinutes(target, now) % 60,
      seconds: differenceInSeconds(target, now) % 60,
      isPast: false
    };
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Exam Countdown Timer</h1>
        <p className="text-slate-500">Keep track of your upcoming exams and stay motivated.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile & Add Exam */}
        <div className="lg:col-span-1 space-y-8">
          {/* Profile Section */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full translate-x-1/2 -translate-y-1/2 -z-10"></div>
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary/20 p-1">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary rounded-xl">
                    <User className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-900">{user?.displayName || 'Student'}</h3>
                <p className="text-xs text-slate-500 font-medium">Academic Year 2025-26</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="flex items-center space-x-2 text-primary mb-1">
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Exams</span>
                </div>
                <div className="text-xl font-display font-bold text-slate-900">{exams.length}</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="flex items-center space-x-2 text-primary mb-1">
                  <Award className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Points</span>
                </div>
                <div className="text-xl font-display font-bold text-slate-900">1,250</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm sticky top-24">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center">
              <Plus className="w-5 h-5 mr-2 text-primary" /> Add New Exam
            </h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Exam Name</label>
                <input 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Physics Final"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Exam Date & Time</label>
                <input 
                  type="datetime-local"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
              </div>
              <button 
                onClick={addExam}
                className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-secondary transition-all"
              >
                Add to List
              </button>
            </div>
          </div>
        </div>

        {/* Exam List */}
        <div className="lg:col-span-2 space-y-6">
          {exams.map((exam, index) => {
            const time = getTimeRemaining(exam.date);
            return (
              <div key={index} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-display font-bold text-slate-900">{exam.name}</h3>
                    <p className="text-slate-400 text-sm flex items-center mt-1">
                      <Calendar className="w-3 h-3 mr-1" /> {format(new Date(exam.date), 'PPP p')}
                    </p>
                  </div>
                  <button onClick={() => removeExam(index)} className="text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {time.isPast ? (
                  <div className="bg-slate-50 p-6 rounded-2xl text-center font-bold text-slate-400">
                    EXAM COMPLETED
                  </div>
                ) : (
                  <div className="flex justify-between items-center px-2">
                    <CircularProgress value={time.days} max={100} label="Days" />
                    <CircularProgress value={time.hours} max={24} label="Hours" />
                    <CircularProgress value={time.minutes} max={60} label="Mins" />
                    <CircularProgress value={time.seconds} max={60} label="Secs" />
                  </div>
                )}
                
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full translate-x-1/2 -translate-y-1/2 -z-10"></div>
              </div>
            );
          })}

          {exams.length === 0 && (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
              <Timer className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">No exams added yet. Start by adding one!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
