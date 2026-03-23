import { useState } from 'react';
import { 
  Layers, Scissors, Upload, FileText, Download, Trash2, Plus, Loader2, 
  Minimize2, Image as ImageIcon, Edit3, PenTool, Type, Lock, Unlock, 
  RotateCw, Hash, ExternalLink, Scan, Camera, Sparkles, CheckCircle2,
  ArrowRight, ShieldCheck, Zap, Ban, ImagePlus, Eraser
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import MockRazorpay from '../components/MockRazorpay';

const PDF_TOOLS = [
  { id: 'merge', name: 'Merge PDF', description: 'Combine multiple PDFs into one document.', icon: Layers, color: 'bg-red-500' },
  { id: 'split', name: 'Split PDF', description: 'Extract pages from a PDF or save each page as a separate PDF.', icon: Scissors, color: 'bg-orange-500' },
  { id: 'compress', name: 'Compress PDF', description: 'Reduce the file size of your PDF while optimizing for maximal quality.', icon: Minimize2, color: 'bg-blue-500' },
  { id: 'pdf-to-word', name: 'PDF to Word', description: 'Convert your PDF documents to Word files with incredible accuracy.', icon: FileText, color: 'bg-indigo-500' },
  { id: 'word-to-pdf', name: 'Word to PDF', description: 'Make DOC and DOCX files easy to read by converting them to PDF.', icon: FileText, color: 'bg-blue-600' },
  { id: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Extract all images from a PDF or convert each page to a JPG image.', icon: ImageIcon, color: 'bg-amber-500' },
  { id: 'jpg-to-pdf', name: 'JPG to PDF', description: 'Convert JPG, PNG, BMP, GIF, and TIFF images to PDF.', icon: ImageIcon, color: 'bg-emerald-500' },
  { id: 'edit', name: 'Edit PDF', description: 'Add text, images, shapes or freehand annotations to a PDF.', icon: Edit3, color: 'bg-sky-500' },
  { id: 'sign', name: 'Add Signature', description: 'Sign yourself or request electronic signatures from others.', icon: PenTool, color: 'bg-violet-500' },
  { id: 'watermark', name: 'Watermark', description: 'Stamp an image or text over your PDF in seconds.', icon: Type, color: 'bg-pink-500' },
  { id: 'add-background', name: 'Add Background', description: 'Add a background image or color to your PDF pages.', icon: ImagePlus, color: 'bg-blue-400' },
  { id: 'remove-background', name: 'Remove Background', description: 'Remove the background from your PDF documents.', icon: Eraser, color: 'bg-slate-500' },
  { id: 'lock', name: 'Lock PDF', description: 'Protect PDF files with a password. Encrypt PDF documents.', icon: Lock, color: 'bg-slate-700' },
  { id: 'unlock', name: 'Unlock PDF', description: 'Remove PDF password security, giving you the freedom to use your PDFs.', icon: Unlock, color: 'bg-slate-400' },
  { id: 'rotate', name: 'Rotate PDF', description: 'Rotate your PDFs the way you need them. Even multiple PDFs at once!', icon: RotateCw, color: 'bg-teal-500' },
  { id: 'page-numbers', name: 'Page Numbers', description: 'Add page numbers to a PDF with ease. Choose position, size, and font.', icon: Hash, color: 'bg-rose-500' },
  { id: 'delete-pages', name: 'Delete Pages', description: 'Remove pages from a PDF document in a few clicks.', icon: Trash2, color: 'bg-red-600' },
  { id: 'extract-pages', name: 'Extract Pages', description: 'Get a new PDF with only the pages you want from your document.', icon: ExternalLink, color: 'bg-cyan-500' },
  { id: 'ocr', name: 'OCR PDF', description: 'Convert scanned PDF and images into editable Word, Excel and Text formats.', icon: Scan, color: 'bg-purple-500', premium: true },
  { id: 'scan', name: 'Scan to PDF', description: 'Scan documents from your mobile device and save them as PDF.', icon: Camera, color: 'bg-green-500' },
];

export default function PdfTools() {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Section */}
      <div className="bg-white border-b border-slate-100 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-bold mb-6"
          >
            <Sparkles className="w-4 h-4" />
            <span>All-in-One PDF Solution</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
            className="text-4xl md:text-6xl font-display font-bold text-slate-900 mb-6 tracking-tight cursor-default"
          >
            Every tool you need to work with <span className="text-primary">PDFs</span>
          </motion.h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10">
            Fast, secure, and easy to use. 100% free for basic tools. Process your files locally in your browser.
          </p>
          
          {/* AdSense Placeholder */}
          <div className="max-w-4xl mx-auto h-24 bg-slate-100 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">
            Advertisement - Google AdSense
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {PDF_TOOLS.map((tool, index) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link 
                to={`/tools/pdf/${tool.id}`}
                className="group block h-full bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all relative overflow-hidden"
              >
                <div className={`w-12 h-12 ${tool.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-current/20 group-hover:scale-110 transition-transform`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-display font-bold text-slate-900 mb-2 flex items-center">
                  {tool.name}
                  {tool.premium && (
                    <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-600 text-[10px] font-bold rounded-full uppercase tracking-wider">Premium</span>
                  )}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {tool.description}
                </p>
                <div className="mt-6 flex items-center text-primary font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  Use Tool <ArrowRight className="w-4 h-4 ml-1" />
                </div>
                
                {/* Decorative background element */}
                <div className={`absolute -bottom-4 -right-4 w-24 h-24 ${tool.color} opacity-[0.03] rounded-full group-hover:scale-150 transition-transform`}></div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Premium Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="bg-slate-900 rounded-[3rem] p-8 md:p-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/10 text-white rounded-full text-sm font-bold mb-6">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Go Premium</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6 leading-tight">
                Unlock the full power of <span className="text-primary">StudyTools PDF</span>
              </h2>
              <p className="text-slate-400 text-lg mb-8">
                Get access to advanced features and boost your productivity with our premium plan.
              </p>
              
              <div className="space-y-4 mb-10">
                {[
                  { icon: Scan, text: 'Advanced OCR Technology', desc: 'Convert scans to editable text' },
                  { icon: Ban, text: 'Ad-Free Experience', desc: 'No distractions while you work' },
                  { icon: Zap, text: 'Ultra-Fast Processing', desc: 'Priority server access' },
                  { icon: ShieldCheck, text: 'Unlimited File Sizes', desc: 'Process massive documents' }
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-sm">{item.text}</h4>
                      <p className="text-slate-500 text-xs">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-display font-bold text-slate-900 mb-2">Premium Plan</h3>
                <div className="flex items-center justify-center">
                  <span className="text-4xl font-display font-bold text-slate-900">₹20</span>
                  <span className="text-slate-500 ml-2">/ month</span>
                </div>
              </div>
              
              <div className="space-y-4 mb-10">
                {['All Basic Tools', 'Advanced OCR', 'No Ads', 'Priority Support', 'Cloud Storage (5GB)'].map((item, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="text-slate-600 font-medium">{item}</span>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => setIsPaymentOpen(true)}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all"
              >
                Subscribe Now
              </button>
              <p className="text-center text-[10px] text-slate-400 mt-4">
                Secure payment via Razorpay. Cancel anytime.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mock Payment Modal */}
      <MockRazorpay 
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onSuccess={() => {
          console.log("Payment Successful! You are now a Premium member.");
        }}
        amount={20}
        planName="Premium Plan (Monthly)"
      />

      {/* AdSense Placeholder */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="h-32 bg-slate-100 rounded-3xl border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">
          Advertisement - Google AdSense
        </div>
      </div>
    </div>
  );
}
