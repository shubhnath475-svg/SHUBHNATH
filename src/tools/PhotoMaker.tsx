import { useState, useCallback } from 'react';
import { Camera, Download, Trash2, Upload, Layout, Crop, Check, X as CloseIcon } from 'lucide-react';
import { generateA4PhotoSheet } from '../utils/pdf';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../utils/cropImage';
import { motion, AnimatePresence } from 'motion/react';

export default function PhotoMaker() {
  const [image, setImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [count, setCount] = useState(30);
  const [isCropping, setIsCropping] = useState(false);
  
  // Cropper state
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setIsCropping(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const showCroppedImage = useCallback(async () => {
    try {
      if (image && croppedAreaPixels) {
        const cropped = await getCroppedImg(image, croppedAreaPixels);
        setCroppedImage(cropped);
        setIsCropping(false);
      }
    } catch (e) {
      console.error(e);
    }
  }, [image, croppedAreaPixels]);

  const handleDownload = () => {
    const finalImage = croppedImage || image;
    if (finalImage) {
      generateA4PhotoSheet(finalImage, count);
    }
  };

  const displayImage = croppedImage || image;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <Camera className="w-8 h-8 text-primary" />
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">Passport Size Photo Maker</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Upload your photo, crop it to perfection, and generate a print-ready A4 sheet.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center">
              <Upload className="w-5 h-5 mr-3 text-primary" /> Upload & Edit
            </h3>
            
            <div className="space-y-6">
              <label className="block w-full aspect-square border-2 border-dashed border-slate-200 rounded-[2rem] cursor-pointer hover:border-primary transition-all relative overflow-hidden group">
                {displayImage ? (
                  <img src={displayImage} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                    <Camera className="w-10 h-10 mb-3 opacity-20" />
                    <span className="text-sm font-bold uppercase tracking-widest">Upload Photo</span>
                  </div>
                )}
                <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                {displayImage && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-bold uppercase tracking-widest">Change Photo</span>
                  </div>
                )}
              </label>

              {displayImage && (
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsCropping(true)}
                    className="flex-1 py-3 bg-slate-50 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center"
                  >
                    <Crop className="w-4 h-4 mr-2" /> Recrop
                  </button>
                  <button 
                    onClick={() => {setImage(null); setCroppedImage(null);}}
                    className="flex-1 py-3 bg-red-50 text-red-500 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-all flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center">
              <Layout className="w-5 h-5 mr-3 text-primary" /> Sheet Settings
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Number of Photos</label>
                <select 
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none font-bold text-slate-700"
                >
                  <option value={6}>6 Photos (Single Line)</option>
                  <option value={12}>12 Photos (Small Sheet)</option>
                  <option value={24}>24 Photos (Half Sheet)</option>
                  <option value={30}>30 Photos (Full A4)</option>
                  <option value={40}>40 Photos (Max Density)</option>
                </select>
              </div>
              
              <button 
                disabled={!displayImage}
                onClick={handleDownload}
                className="w-full py-5 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" /> 
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="bg-slate-200 p-8 rounded-[3rem] min-h-[600px] flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-50"></div>
            
            {displayImage ? (
              <div className="bg-white shadow-2xl w-full max-w-[450px] aspect-[1/1.414] p-12 flex flex-col items-center overflow-hidden">
                <div className={`w-full flex flex-wrap gap-1 ${count === 6 ? 'justify-center mt-10' : 'justify-start'}`}>
                  {Array.from({ length: count }).map((_, i) => (
                    <div 
                      key={i} 
                      className="border border-slate-200 relative overflow-hidden shadow-sm"
                      style={{ 
                        width: count === 6 ? '15%' : count <= 12 ? '22%' : '18%',
                        aspectRatio: '3.5/4.5'
                      }}
                    >
                      <img src={displayImage} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                {count === 6 && (
                  <div className="mt-8 text-[8px] font-bold text-slate-300 uppercase tracking-widest text-center border-t border-dashed border-slate-100 pt-4 w-full">
                    Single Line Layout Optimized for A4
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-400">
                <Layout className="w-20 h-20 mx-auto mb-4 opacity-10" />
                <p className="font-bold uppercase tracking-widest text-xs">Upload a photo to see preview</p>
              </div>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> A4 Size Layout</span>
            <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> 3.5cm x 4.5cm Photos</span>
            <span className="flex items-center"><div className="w-2 h-2 bg-primary rounded-full mr-2"></div> High Quality PDF</span>
          </div>
        </div>
      </div>

      {/* Cropping Modal */}
      <AnimatePresence>
        {isCropping && image && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col h-[80vh]"
            >
              <div className="p-6 border-b flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Crop Your Photo</h3>
                <button 
                  onClick={() => setIsCropping(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <CloseIcon className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="flex-1 relative bg-slate-50">
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  aspect={3.5 / 4.5}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                />
              </div>

              <div className="p-8 bg-white space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>Zoom</span>
                    <span>{Math.round(zoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setIsCropping(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={showCroppedImage}
                    className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center"
                  >
                    <Check className="w-5 h-5 mr-2" /> Apply Crop
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
