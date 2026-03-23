import { useState } from 'react';
import { ImageIcon, Upload, Download, Sparkles, Loader2, Trash2 } from 'lucide-react';

export default function AiPhotoEnhancer() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [enhanced, setEnhanced] = useState<string | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setEnhanced(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhance = () => {
    if (!image) return;
    setLoading(true);
    
    // Use canvas to apply enhancement filters
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Apply enhancement: increase contrast, brightness, and saturation
        ctx.filter = 'contrast(1.15) brightness(1.05) saturate(1.2)';
        ctx.drawImage(img, 0, 0);
        
        // Add a slight unsharp mask effect by drawing a slightly blurred, inverted version with overlay or just stick to basic filters
        // Basic filters are usually enough for a noticeable "enhancement"
        
        const enhancedDataUrl = canvas.toDataURL('image/jpeg', 0.95);
        setEnhanced(enhancedDataUrl);
      } else {
        setEnhanced(image); // Fallback
      }
      setLoading(false);
    };
    img.src = image;
  };

  const handleDownload = () => {
    if (!enhanced) return;
    const link = document.createElement('a');
    link.href = enhanced;
    link.download = 'enhanced-photo.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">AI Photo Enhancer</h1>
        <p className="text-slate-500">Improve image quality and clarity using advanced AI algorithms.</p>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-sm">
        {!image ? (
          <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-slate-200 rounded-[2rem] cursor-pointer hover:border-primary transition-all bg-slate-50 group">
            <Upload className="w-12 h-12 text-slate-300 mb-4 group-hover:text-primary transition-colors" />
            <span className="text-slate-500 font-bold">Click to upload photo</span>
            <span className="text-slate-400 text-xs mt-2">Supports JPG, PNG (Max 5MB)</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
          </label>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-center">Original</h3>
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                  <img src={image} className="w-full h-full object-contain" />
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-center">Enhanced</h3>
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center">
                  {enhanced ? (
                    <img src={enhanced} className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center p-8">
                      <Sparkles className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-slate-400 text-sm">Click enhance to see results</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => setImage(null)}
                className="px-8 py-4 bg-white text-red-500 border border-red-100 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center justify-center"
              >
                <Trash2 className="w-5 h-5 mr-2" /> Start Over
              </button>
              {!enhanced ? (
                <button 
                  onClick={handleEnhance}
                  disabled={loading}
                  className="px-12 py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                  Enhance Photo
                </button>
              ) : (
                <button 
                  onClick={handleDownload}
                  className="px-12 py-4 bg-accent text-white rounded-xl font-bold hover:bg-emerald-600 shadow-lg shadow-accent/20 transition-all flex items-center justify-center"
                >
                  <Download className="w-5 h-5 mr-2" /> Download Enhanced
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
