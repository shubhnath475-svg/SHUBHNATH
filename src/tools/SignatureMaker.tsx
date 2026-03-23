import { useState } from 'react';
import { Signature, Download, Trash2, PenTool, Type } from 'lucide-react';
import { useRef, useEffect } from 'react';

export default function SignatureMaker() {
  const [activeTab, setActiveTab] = useState<'draw' | 'type'>('draw');
  const [text, setText] = useState('');
  const [color, setColor] = useState('#000000');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (activeTab === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, [activeTab, color]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.beginPath();
    }
  };

  const draw = (e: any) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const handleDownload = () => {
    if (activeTab === 'draw' && canvasRef.current) {
      const link = document.createElement('a');
      link.download = 'signature.png';
      link.href = canvasRef.current.toDataURL();
      link.click();
    } else if (activeTab === 'type' && text) {
      // For typed signature, we'd draw text to a hidden canvas and download
      const canvas = document.createElement('canvas');
      canvas.width = 500;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 500, 200);
        ctx.font = '48px "Dancing Script", cursive';
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(text, 250, 110);
        const link = document.createElement('a');
        link.download = 'signature.png';
        link.href = canvas.toDataURL();
        link.click();
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Signature className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Signature Maker</h1>
        <p className="text-slate-500">Draw or type your signature and download it as a transparent PNG.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setActiveTab('draw')}
            className={`flex-1 py-6 font-bold flex items-center justify-center transition-all ${activeTab === 'draw' ? 'text-primary bg-primary/5 border-b-2 border-primary' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <PenTool className="w-5 h-5 mr-2" /> Draw Signature
          </button>
          <button 
            onClick={() => setActiveTab('type')}
            className={`flex-1 py-6 font-bold flex items-center justify-center transition-all ${activeTab === 'type' ? 'text-primary bg-primary/5 border-b-2 border-primary' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Type className="w-5 h-5 mr-2" /> Type Signature
          </button>
        </div>

        <div className="p-8 md:p-12">
          {activeTab === 'draw' ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {['#000000', '#2563eb', '#dc2626'].map(c => (
                    <button 
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${color === c ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <button onClick={clearCanvas} className="text-red-500 font-bold text-sm flex items-center hover:underline">
                  <Trash2 className="w-4 h-4 mr-1" /> Clear
                </button>
              </div>
              <canvas 
                ref={canvasRef}
                width={800}
                height={300}
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseMove={draw}
                onMouseOut={stopDrawing}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
                className="w-full h-[300px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl cursor-crosshair"
              />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Enter Your Name</label>
                <input 
                  type="text"
                  placeholder="e.g. John Doe"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>
              <div className="bg-slate-50 h-[200px] rounded-3xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                <span className="text-5xl md:text-7xl text-slate-900" style={{ fontFamily: '"Dancing Script", cursive', color: color }}>
                  {text || 'Signature'}
                </span>
              </div>
            </div>
          )}

          <button 
            onClick={handleDownload}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center mt-8"
          >
            <Download className="w-5 h-5 mr-2" /> Download Signature PNG
          </button>
        </div>
      </div>
      
      <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap" rel="stylesheet" />
    </div>
  );
}
