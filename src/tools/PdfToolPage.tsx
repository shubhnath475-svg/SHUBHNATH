import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Upload, FileText, Download, Trash2, Loader2, 
  ArrowLeft, CheckCircle2, AlertCircle, File
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFDocument, degrees } from 'pdf-lib';

export default function PdfToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
