import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Tools from './pages/Tools';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import API from './pages/API';
import Pricing from './pages/Pricing';

// Tool Pages
import ResumeBuilder from './tools/ResumeBuilder';
import PhotoMaker from './tools/PhotoMaker';
import AdmitCard from './tools/AdmitCard';
import TimeTable from './tools/TimeTable';
import PdfTools from './tools/PdfTools';
import PdfToolPage from './tools/PdfToolPage';
import IdCardMaker from './tools/IdCardMaker';
import CertificateGenerator from './tools/CertificateGenerator';
import MarksheetGenerator from './tools/MarksheetGenerator';
import LetterGenerator from './tools/LetterGenerator';
import AiPhotoEnhancer from './tools/AiPhotoEnhancer';
import BackgroundRemover from './tools/BackgroundRemover';
import SignatureMaker from './tools/SignatureMaker';
import AiResumeImprover from './tools/AiResumeImprover';
import AiNotes from './tools/AiNotes';
import QuizGenerator from './tools/QuizGenerator';
import ExamCountdown from './tools/ExamCountdown';
import QuestionPaperGenerator from './tools/QuestionPaperGenerator';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useFirebase();
  const location = useLocation();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/api" element={<API />} />
          <Route path="/pricing" element={<Pricing />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          {/* Tool Routes */}
          <Route path="/tools/resume-builder" element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>} />
          <Route path="/tools/photo-maker" element={<ProtectedRoute><PhotoMaker /></ProtectedRoute>} />
          <Route path="/tools/admit-card" element={<ProtectedRoute><AdmitCard /></ProtectedRoute>} />
          <Route path="/tools/time-table" element={<ProtectedRoute><TimeTable /></ProtectedRoute>} />
          <Route path="/tools/pdf-tools" element={<ProtectedRoute><PdfTools /></ProtectedRoute>} />
          <Route path="/tools/pdf/:toolId" element={<ProtectedRoute><PdfToolPage /></ProtectedRoute>} />
          <Route path="/tools/id-card-maker" element={<ProtectedRoute><IdCardMaker /></ProtectedRoute>} />
          <Route path="/tools/certificate-generator" element={<ProtectedRoute><CertificateGenerator /></ProtectedRoute>} />
          <Route path="/tools/marksheet-generator" element={<ProtectedRoute><MarksheetGenerator /></ProtectedRoute>} />
          <Route path="/tools/letter-generator" element={<ProtectedRoute><LetterGenerator /></ProtectedRoute>} />
          <Route path="/tools/photo-enhancer" element={<ProtectedRoute><AiPhotoEnhancer /></ProtectedRoute>} />
          <Route path="/tools/background-remover" element={<ProtectedRoute><BackgroundRemover /></ProtectedRoute>} />
          <Route path="/tools/signature-maker" element={<ProtectedRoute><SignatureMaker /></ProtectedRoute>} />
          <Route path="/tools/resume-improver" element={<ProtectedRoute><AiResumeImprover /></ProtectedRoute>} />
          <Route path="/tools/ai-notes" element={<ProtectedRoute><AiNotes /></ProtectedRoute>} />
          <Route path="/tools/quiz-generator" element={<ProtectedRoute><QuizGenerator /></ProtectedRoute>} />
          <Route path="/tools/exam-countdown" element={<ProtectedRoute><ExamCountdown /></ProtectedRoute>} />
          <Route path="/tools/question-paper" element={<ProtectedRoute><QuestionPaperGenerator /></ProtectedRoute>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <FirebaseProvider>
        <AppRoutes />
      </FirebaseProvider>
    </Router>
  );
}
