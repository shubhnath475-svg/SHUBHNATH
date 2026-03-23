import { useState } from 'react';
import { CheckSquare, Send, Loader2, Award, RefreshCw, ChevronRight } from 'lucide-react';
import { generateQuiz } from '../services/gemini';

export default function QuizGenerator() {
  const [subject, setSubject] = useState('');
  const [quiz, setQuiz] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<'input' | 'quiz' | 'result'>('input');
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);

  const handleGenerate = async () => {
    if (!subject) return;
    setLoading(true);
    try {
      const result = await generateQuiz(subject);
      setQuiz(result);
      setUserAnswers(new Array(result.length).fill(-1));
      setCurrentStep('quiz');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    let newScore = 0;
    quiz.forEach((q, i) => {
      if (userAnswers[i] === q.correctAnswer) newScore++;
    });
    setScore(newScore);
    setCurrentStep('result');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckSquare className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">AI Quiz Generator</h1>
        <p className="text-slate-500">Generate MCQ quizzes for any subject and test your knowledge.</p>
      </div>

      {currentStep === 'input' && (
        <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Enter Subject or Topic</label>
              <input 
                type="text"
                placeholder="e.g. Physics, Biology, Modern History"
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <button 
              onClick={handleGenerate}
              disabled={loading || !subject}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
              Generate Quiz
            </button>
          </div>
        </div>
      )}

      {currentStep === 'quiz' && (
        <div className="space-y-8">
          {quiz.map((q, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">
                <span className="text-primary mr-2">Q{i+1}.</span> {q.question}
              </h3>
              <div className="space-y-3">
                {q.options.map((option: string, optIdx: number) => (
                  <button
                    key={optIdx}
                    onClick={() => {
                      const newAnswers = [...userAnswers];
                      newAnswers[i] = optIdx;
                      setUserAnswers(newAnswers);
                    }}
                    className={`w-full text-left px-6 py-4 rounded-2xl border-2 transition-all font-medium ${
                      userAnswers[i] === optIdx 
                      ? 'border-primary bg-primary/5 text-primary' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center text-xs font-bold ${
                        userAnswers[i] === optIdx ? 'border-primary bg-primary text-white' : 'border-slate-200 text-slate-400'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      {option}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button 
            onClick={handleSubmit}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all"
          >
            Submit Quiz
          </button>
        </div>
      )}

      {currentStep === 'result' && (
        <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm text-center">
          <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <Award className="w-12 h-12 text-accent" />
          </div>
          <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">Quiz Completed!</h2>
          <p className="text-slate-500 mb-8">You scored {score} out of {quiz.length}</p>
          
          <div className="text-6xl font-display font-bold text-primary mb-12">
            {Math.round((score / quiz.length) * 100)}%
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setCurrentStep('input')}
              className="px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary transition-all flex items-center justify-center"
            >
              <RefreshCw className="w-5 h-5 mr-2" /> Try Another Subject
            </button>
            <button 
              onClick={() => {
                setUserAnswers(new Array(quiz.length).fill(-1));
                setCurrentStep('quiz');
              }}
              className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
