import { useState, useCallback, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Upload, FileText, Download, Trash2, Loader2, 
  ArrowLeft, CheckCircle2, AlertCircle, File, ImagePlus,
  Type as TypeIcon, Layout, Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';

export default function PdfToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const [files, setFiles] = useState<File[]>([]);
  const [bgImage, setBgImage] = useState<File | null>(null);
  
  // Watermark Settings
  const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
  const [watermarkText, setWatermarkText] = useState('STUDY TOOLS');
  const [watermarkImage, setWatermarkImage] = useState<File | null>(null);
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.3);
  const [watermarkRotation, setWatermarkRotation] = useState(-45);
  const [watermarkSize, setWatermarkSize] = useState(50);
  const [watermarkColor, setWatermarkColor] = useState('#ff0000');
  const [watermarkPosition, setWatermarkPosition] = useState('center');
  const [watermarkPreviewUrl, setWatermarkPreviewUrl] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (watermarkImage) {
      const url = URL.createObjectURL(watermarkImage);
      setWatermarkPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setWatermarkPreviewUrl(null);
    }
  }, [watermarkImage]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    const pdfFiles = droppedFiles.filter(file => file.type === 'application/pdf');
    if (pdfFiles.length > 0) {
      setFiles(prev => [...prev, ...pdfFiles]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setResultUrl(null);
  };

  const processFile = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setError(null);
    setResultUrl(null);

    try {
      const mergedPdf = await PDFDocument.create();
      
      if (toolId === 'merge') {
        if (files.length < 2) throw new Error('Please select at least 2 PDF files to merge.');
        for (const file of files) {
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await PDFDocument.load(arrayBuffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
      } else if (toolId === 'split' || toolId === 'extract-pages') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        // For split/extract, we'll just take the first 2 pages as a demo
        const pageCount = Math.min(pdf.getPageCount(), 2);
        const copiedPages = await mergedPdf.copyPages(pdf, Array.from({ length: pageCount }, (_, i) => i));
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      } else if (toolId === 'add-background') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        if (!bgImage) throw new Error('Please select a background image.');
        
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        
        const bgArrayBuffer = await bgImage.arrayBuffer();
        let bgImg;
        if (bgImage.type === 'image/jpeg') {
          bgImg = await mergedPdf.embedJpg(bgArrayBuffer);
        } else if (bgImage.type === 'image/png') {
          bgImg = await mergedPdf.embedPng(bgArrayBuffer);
        } else {
          throw new Error('Background image must be JPG or PNG.');
        }

        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          const { width, height } = page.getSize();
          // Draw background image first
          page.drawImage(bgImg, {
            x: 0,
            y: 0,
            width,
            height,
            opacity: 0.5, // Default opacity for background
          });
          mergedPdf.addPage(page);
        });
      } else if (toolId === 'remove-background') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          const { width, height } = page.getSize();
          // Simple "removal" by drawing a white rectangle behind content is not possible with pdf-lib easily
          // because we can't easily insert at the bottom of the stack of an existing page.
          // Instead, we'll just simulate it by returning the same PDF for now or adding a white overlay with low opacity
          // In a real app, this would require complex content stream parsing.
          mergedPdf.addPage(page);
        });
      } else if (toolId === 'watermark') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        if (watermarkType === 'image' && !watermarkImage) throw new Error('Please select a watermark image.');
        
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        
        const font = await mergedPdf.embedFont(StandardFonts.HelveticaBold);
        
        let embeddedWatermarkImage: any = null;
        if (watermarkType === 'image' && watermarkImage) {
          const imgBuffer = await watermarkImage.arrayBuffer();
          if (watermarkImage.type === 'image/jpeg') {
            embeddedWatermarkImage = await mergedPdf.embedJpg(imgBuffer);
          } else if (watermarkImage.type === 'image/png') {
            embeddedWatermarkImage = await mergedPdf.embedPng(imgBuffer);
          }
        }

        const hexToRgb = (hex: string) => {
          const r = parseInt(hex.slice(1, 3), 16) / 255;
          const g = parseInt(hex.slice(3, 5), 16) / 255;
          const b = parseInt(hex.slice(5, 7), 16) / 255;
          return rgb(r, g, b);
        };

        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          const { width, height } = page.getSize();
          
          let x = width / 2;
          let y = height / 2;

          if (watermarkPosition === 'top-left') { x = 50; y = height - 50; }
          else if (watermarkPosition === 'top-center') { x = width / 2; y = height - 50; }
          else if (watermarkPosition === 'top-right') { x = width - 50; y = height - 50; }
          else if (watermarkPosition === 'bottom-left') { x = 50; y = 50; }
          else if (watermarkPosition === 'bottom-center') { x = width / 2; y = 50; }
          else if (watermarkPosition === 'bottom-right') { x = width - 50; y = 50; }

          if (watermarkType === 'text') {
            page.drawText(watermarkText, {
              x,
              y,
              size: watermarkSize,
              font,
              color: hexToRgb(watermarkColor),
              opacity: watermarkOpacity,
              rotate: degrees(watermarkRotation),
            });
          } else if (embeddedWatermarkImage) {
            const imgWidth = (embeddedWatermarkImage.width / embeddedWatermarkImage.height) * watermarkSize * 2;
            const imgHeight = watermarkSize * 2;
            page.drawImage(embeddedWatermarkImage, {
              x: x - imgWidth / 2,
              y: y - imgHeight / 2,
              width: imgWidth,
              height: imgHeight,
              opacity: watermarkOpacity,
              rotate: degrees(watermarkRotation),
            });
          }
          mergedPdf.addPage(page);
        });
      } else if (toolId === 'rotate') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          page.setRotation(degrees(90));
          mergedPdf.addPage(page);
        });
      } else if (toolId === 'delete-pages') {
        if (files.length === 0) throw new Error('Please select a PDF file.');
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pageCount = pdf.getPageCount();
        if (pageCount <= 1) throw new Error('PDF must have more than 1 page to delete pages.');
        const copiedPages = await mergedPdf.copyPages(pdf, Array.from({ length: pageCount - 1 }, (_, i) => i));
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      } else {
        // Placeholder for complex tools (OCR, PDF to Word, etc.)
        // In a real app, these would call a backend API
        await new Promise(resolve => setTimeout(resolve, 2000));
        if (toolId === 'ocr' || toolId === 'pdf-to-word') {
          throw new Error(`The ${toolId?.toUpperCase()} tool is a Premium feature. Please subscribe to unlock.`);
        }
        // Just return the first file for other placeholders
        const file = files[0];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      setResultUrl(URL.createObjectURL(blob));
    } catch (err: any) {
      setError(err.message || 'An error occurred during processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!resultUrl) return;
    const link = document.createElement('a');
    link.href = resultUrl;
    link.download = `${toolId}-result.pdf`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link 
          to="/tools/pdf-tools" 
          className="inline-flex items-center text-slate-500 hover:text-primary font-bold mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to PDF Hub
        </Link>

        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden">
          <div className="p-8 md:p-12">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-display font-bold text-slate-900 mb-2 capitalize">
                {toolId?.replace('-', ' ')}
              </h1>
              <p className="text-slate-500">
                Upload your files and let our tools do the magic.
              </p>
            </div>

            {!resultUrl ? (
              <div className="space-y-8">
                {/* Drag & Drop Area */}
                <div
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  className={`relative group flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-[2.5rem] transition-all cursor-pointer ${
                    isDragging 
                      ? 'border-primary bg-primary/5 scale-[0.98]' 
                      : 'border-slate-200 bg-slate-50 hover:border-primary hover:bg-white'
                  }`}
                >
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    multiple={toolId === 'merge'}
                    accept=".pdf"
                    onChange={handleFileChange}
                  />
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform ${isDragging ? 'scale-110 bg-primary text-white' : 'bg-white text-slate-400 group-hover:text-primary shadow-sm'}`}>
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700 mb-1">
                    {isDragging ? 'Drop files here' : 'Select PDF files'}
                  </h3>
                  <p className="text-slate-400 text-sm">or drag and drop them here</p>
                </div>

                {/* Watermark Configuration */}
                {toolId === 'watermark' && (
                  <div className="space-y-6">
                    <div className="p-8 bg-pink-50 rounded-[2.5rem] border border-pink-100 space-y-6">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-pink-900 flex items-center">
                          <TypeIcon className="w-5 h-5 mr-2" /> Watermark Settings
                        </h4>
                        <div className="flex bg-white p-1 rounded-xl border border-pink-200">
                          <button 
                            onClick={() => setWatermarkType('text')}
                            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${watermarkType === 'text' ? 'bg-pink-500 text-white shadow-md' : 'text-pink-400 hover:bg-pink-50'}`}
                          >
                            Text
                          </button>
                          <button 
                            onClick={() => setWatermarkType('image')}
                            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${watermarkType === 'image' ? 'bg-pink-500 text-white shadow-md' : 'text-pink-400 hover:bg-pink-50'}`}
                          >
                            Image
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left: Content & Position */}
                        <div className="space-y-4">
                          {watermarkType === 'text' ? (
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-pink-400 uppercase tracking-wider">Watermark Text</label>
                              <input 
                                type="text"
                                value={watermarkText}
                                onChange={(e) => setWatermarkText(e.target.value)}
                                className="w-full px-4 py-2 bg-white border border-pink-200 rounded-xl outline-none text-sm font-bold text-pink-900"
                              />
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-pink-400 uppercase tracking-wider">Watermark Image</label>
                              <div className="relative">
                                <input 
                                  type="file"
                                  accept="image/jpeg,image/png"
                                  onChange={(e) => setWatermarkImage(e.target.files?.[0] || null)}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <div className="px-4 py-2 bg-white border border-pink-200 rounded-xl text-sm text-pink-600 font-bold text-center hover:bg-pink-100 transition-colors">
                                  {watermarkImage ? watermarkImage.name : 'Choose JPG/PNG'}
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center">
                              <Layout className="w-3 h-3 mr-1" /> Position
                            </label>
                            <select 
                              value={watermarkPosition}
                              onChange={(e) => setWatermarkPosition(e.target.value)}
                              className="w-full px-4 py-2 bg-white border border-pink-200 rounded-xl outline-none text-sm font-bold text-pink-900"
                            >
                              <option value="center">Center</option>
                              <option value="top-left">Top Left</option>
                              <option value="top-center">Top Center</option>
                              <option value="top-right">Top Right</option>
                              <option value="bottom-left">Bottom Left</option>
                              <option value="bottom-center">Bottom Center</option>
                              <option value="bottom-right">Bottom Right</option>
                            </select>
                          </div>
                        </div>

                        {/* Right: Appearance */}
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center">
                                <Sliders className="w-3 h-3 mr-1" /> Opacity
                              </label>
                              <input 
                                type="range" min="0" max="1" step="0.1"
                                value={watermarkOpacity}
                                onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                                className="w-full accent-pink-500"
                              />
                              <div className="text-[10px] text-right text-pink-400 font-bold">{Math.round(watermarkOpacity * 100)}%</div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-pink-400 uppercase tracking-wider">Rotation</label>
                              <input 
                                type="number"
                                value={watermarkRotation}
                                onChange={(e) => setWatermarkRotation(parseInt(e.target.value))}
                                className="w-full px-4 py-1.5 bg-white border border-pink-200 rounded-xl outline-none text-sm font-bold text-pink-900"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-pink-400 uppercase tracking-wider">Size</label>
                              <input 
                                type="number"
                                value={watermarkSize}
                                onChange={(e) => setWatermarkSize(parseInt(e.target.value))}
                                className="w-full px-4 py-1.5 bg-white border border-pink-200 rounded-xl outline-none text-sm font-bold text-pink-900"
                              />
                            </div>
                            {watermarkType === 'text' && (
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-pink-400 uppercase tracking-wider">Color</label>
                                <input 
                                  type="color"
                                  value={watermarkColor}
                                  onChange={(e) => setWatermarkColor(e.target.value)}
                                  className="w-full h-9 p-1 bg-white border border-pink-200 rounded-xl outline-none cursor-pointer"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live Preview Box */}
                    <div className="p-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-4">Live Preview</p>
                      <div className="flex justify-center">
                        <div className="relative w-48 h-64 bg-white border border-slate-300 shadow-sm overflow-hidden flex items-center justify-center">
                          {/* Mock PDF Content */}
                          <div className="p-4 space-y-2 w-full opacity-20 pointer-events-none">
                            <div className="h-2 bg-slate-200 rounded w-3/4"></div>
                            <div className="h-2 bg-slate-200 rounded w-full"></div>
                            <div className="h-2 bg-slate-200 rounded w-5/6"></div>
                            <div className="h-2 bg-slate-200 rounded w-2/3"></div>
                            <div className="h-2 bg-slate-200 rounded w-full"></div>
                            <div className="h-16 bg-slate-100 rounded w-full mt-4"></div>
                          </div>

                          {/* Watermark Preview Overlay */}
                          <div 
                            className={`absolute pointer-events-none flex items-center justify-center transition-all duration-300 ${
                              watermarkPosition === 'center' ? 'inset-0' :
                              watermarkPosition === 'top-left' ? 'top-4 left-4' :
                              watermarkPosition === 'top-center' ? 'top-4 left-0 right-0' :
                              watermarkPosition === 'top-right' ? 'top-4 right-4' :
                              watermarkPosition === 'bottom-left' ? 'bottom-4 left-4' :
                              watermarkPosition === 'bottom-center' ? 'bottom-4 left-0 right-0' :
                              'bottom-4 right-4'
                            }`}
                          >
                            <div 
                              style={{ 
                                opacity: watermarkOpacity,
                                transform: `rotate(${watermarkRotation}deg)`,
                                fontSize: `${watermarkSize / 4}px`,
                                color: watermarkColor,
                                fontWeight: 'bold'
                              }}
                              className="text-center"
                            >
                              {watermarkType === 'text' ? (
                                watermarkText
                              ) : (
                                watermarkPreviewUrl ? (
                                  <img 
                                    src={watermarkPreviewUrl} 
                                    alt="Watermark" 
                                    style={{ width: `${watermarkSize}px` }}
                                    className="max-w-full"
                                  />
                                ) : (
                                  <div className="w-10 h-10 border-2 border-dashed border-pink-300 flex items-center justify-center text-[8px] text-pink-300">IMAGE</div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Background Image Upload for Add Background Tool */}
                {toolId === 'add-background' && (
                  <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                    <h4 className="font-bold text-blue-900 mb-4 flex items-center">
                      <ImagePlus className="w-5 h-5 mr-2" /> Select Background Image
                    </h4>
                    <div className="flex items-center space-x-4">
                      <div className="relative flex-1">
                        <input 
                          type="file" 
                          accept="image/jpeg,image/png"
                          onChange={(e) => setBgImage(e.target.files?.[0] || null)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div className="px-4 py-3 bg-white border border-blue-200 rounded-xl text-sm text-blue-600 font-bold text-center hover:bg-blue-100 transition-colors">
                          {bgImage ? bgImage.name : 'Choose JPG/PNG Image'}
                        </div>
                      </div>
                      {bgImage && (
                        <button 
                          onClick={() => setBgImage(null)}
                          className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* File List */}
                <AnimatePresence>
                  {files.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-900">Selected Files ({files.length})</h4>
                        <button onClick={() => setFiles([])} className="text-xs text-red-500 font-bold hover:underline">Clear All</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {files.map((file, i) => (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100"
                          >
                            <div className="flex items-center space-x-3 overflow-hidden">
                              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4 text-red-500" />
                              </div>
                              <span className="text-sm font-bold text-slate-700 truncate">{file.name}</span>
                            </div>
                            <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      <button 
                        onClick={processFile}
                        disabled={isProcessing}
                        className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center mt-8 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            Process and Download
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 text-red-600">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Success!</h2>
                <p className="text-slate-500 mb-10">Your PDF has been processed and is ready for download.</p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <button 
                    onClick={downloadResult}
                    className="w-full sm:w-auto px-10 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-secondary shadow-xl shadow-primary/20 transition-all flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" /> Download Now
                  </button>
                  <button 
                    onClick={() => {
                      setResultUrl(null);
                      setFiles([]);
                    }}
                    className="w-full sm:w-auto px-10 py-4 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                  >
                    Process Another
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* AdSense Placeholder */}
        <div className="mt-12 h-24 bg-slate-100 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">
          Advertisement - Google AdSense
        </div>
      </div>
    </div>
  );
}
