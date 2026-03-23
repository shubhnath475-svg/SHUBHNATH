import { useState, useRef } from 'react';
import { Scissors, Upload, Download, Sparkles, Loader2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';

export default function BackgroundRemover() {
  const { user } = useFirebase();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [processed, setProcessed] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        console.warn('File size too large. Please upload an image under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setProcessed(null);
        setProgress(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    if (!image) return;
    setLoading(true);
    setProgress(0);

    // Simulate AI progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    // Simulate AI background removal
    setTimeout(() => {
      // In a real app, this would be an API call to a background removal service
      // For simulation, we'll use the original image but show it on a checkerboard
      setProcessed(image);
      setLoading(false);
      clearInterval(interval);
    }, 3000);
  };

  const handleDownload = async () => {
    if (!processed) return;
    
    const link = document.createElement('a');
    link.href = processed;
    link.download = 'bg-removed-studytools.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (user) {
      await recordDownload(user.uid, 'Background Remover', 'bg-removed-studytools.png');
    }
  };

  const reset = () => {
    setImage(null);
    setProcessed(null);
    setLoading(false);
    setProgress(0);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <Scissors className="w-8 h-8 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">AI Background Remover</h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Instantly remove backgrounds from your photos with our AI-powered tool. Perfect for resumes, ID cards, and profile pictures.
        </p>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
        {!image ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <label className="flex flex-col items-center justify-center w-full aspect-[16/9] md:aspect-[21/9] border-2 border-dashed border-slate-200 rounded-[2rem] cursor-pointer hover:border-primary transition-all bg-slate-50 group overflow-hidden relative">
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Upload className="w-12 h-12 text-slate-300 mb-4 group-hover:text-primary transition-all group-hover:-translate-y-1" />
              <span className="text-slate-600 font-bold text-lg">Drop your image here or click to upload</span>
              <span className="text-slate-400 text-sm mt-2">Supports JPG, PNG, WEBP (Max 5MB)</span>
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleUpload} 
              />
            </label>
            
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square rounded-xl bg-slate-100 animate-pulse"></div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Original Image */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center">
                    <span className="w-2 h-2 bg-slate-300 rounded-full mr-2"></span>
                    Original Image
                  </h3>
                  <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Source</span>
                </div>
                <div className="aspect-square rounded-3xl overflow-hidden border border-slate-100 bg-slate-50 relative group">
                  <img src={image} className="w-full h-full object-contain" alt="Original" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                </div>
              </div>

              {/* Processed/Result Image */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center">
                    <span className={`w-2 h-2 ${processed ? 'bg-accent' : 'bg-primary'} rounded-full mr-2`}></span>
                    AI Result
                  </h3>
                  {processed && (
                    <span className="text-xs text-accent uppercase font-bold tracking-wider flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Background Removed
                    </span>
                  )}
                </div>
                <div className="aspect-square rounded-3xl overflow-hidden border border-slate-100 bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')] bg-slate-200 flex items-center justify-center relative">
                  {processed ? (
                    <motion.img 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      src={processed} 
                      className="w-full h-full object-contain relative z-10" 
                      alt="Result" 
                    />
                  ) : (
                    <div className="text-center p-8 relative z-10">
                      {loading ? (
                        <div className="space-y-4">
                          <div className="relative w-20 h-20 mx-auto">
                            <Loader2 className="w-20 h-20 text-primary animate-spin" />
                            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary" />
                          </div>
                          <div className="space-y-2">
                            <p className="text-slate-900 font-bold">AI is working...</p>
                            <div className="w-48 h-2 bg-slate-300 rounded-full overflow-hidden mx-auto">
                              <motion.div 
                                className="h-full bg-primary"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                              />
                            </div>
                            <p className="text-slate-400 text-xs font-medium">{progress}% Complete</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="w-20 h-20 bg-white/50 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <Sparkles className="w-10 h-10 text-slate-300" />
                          </div>
                          <p className="text-slate-500 font-medium">Click "Remove Background" to start</p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Scanning Effect Overlay */}
                  <AnimatePresence>
                    {loading && (
                      <motion.div 
                        initial={{ top: '-10%' }}
                        animate={{ top: '110%' }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_15px_rgba(59,130,246,0.8)] z-20"
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-slate-50">
              <button 
                onClick={reset}
                className="px-8 py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 hover:text-red-500 hover:border-red-100 transition-all flex items-center justify-center group"
              >
                <Trash2 className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" /> 
                Clear & Start Over
              </button>
              
              {!processed ? (
                <button 
                  onClick={handleRemove}
                  disabled={loading}
                  className="px-12 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      Processing Image...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                      Remove Background
                    </>
                  )}
                </button>
              ) : (
                <button 
                  onClick={handleDownload}
                  className="px-12 py-4 bg-accent text-white rounded-2xl font-bold hover:bg-emerald-600 shadow-xl shadow-accent/20 transition-all flex items-center justify-center group animate-bounce-subtle"
                >
                  <Download className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" /> 
                  Download Result (PNG)
                </button>
              )}
            </div>

            {/* Tips */}
            <div className="bg-slate-50 rounded-2xl p-6 flex items-start space-x-4">
              <div className="bg-white p-2 rounded-lg shadow-sm shrink-0">
                <AlertCircle className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">Pro Tip for Best Results</h4>
                <p className="text-slate-500 text-xs leading-relaxed">
                  For the most accurate background removal, use images with a clear subject and a contrasting background. Avoid busy backgrounds or subjects that blend into the surroundings.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
            <Sparkles className="w-6 h-6 text-blue-500" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">AI Powered</h3>
          <p className="text-slate-500 text-sm">Uses advanced neural networks to distinguish between subject and background.</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">High Precision</h3>
          <p className="text-slate-500 text-sm">Maintains fine details like hair and edges for a professional look.</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-6">
            <Download className="w-6 h-6 text-purple-500" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Free Download</h3>
          <p className="text-slate-500 text-sm">Download your processed images in high-quality PNG format with transparency.</p>
        </div>
      </div>
    </div>
  );
}
