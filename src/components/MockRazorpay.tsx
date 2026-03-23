import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Loader2, CheckCircle2, CreditCard, Building2, Wallet, Zap, Lock } from 'lucide-react';

interface MockRazorpayProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
  planName: string;
}

export default function MockRazorpay({ isOpen, onClose, onSuccess, amount, planName }: MockRazorpayProps) {
  const [step, setStep] = useState<'methods' | 'processing' | 'success'>('methods');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setStep('methods');
      setSelectedMethod(null);
    }
  }, [isOpen]);

  const handlePay = () => {
    setStep('processing');
    
    // Simulate network request
    setTimeout(() => {
      setStep('success');
      
      // Auto close after success
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    }, 2500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white p-6 relative">
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                disabled={step === 'processing' || step === 'success'}
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-white">
                  R
                </div>
                <span className="font-semibold tracking-wide">Razorpay Test</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Paying StudyTools for</p>
                  <p className="font-medium">{planName}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">₹{amount}</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 bg-slate-50 flex-grow relative min-h-[300px]">
              {step === 'methods' && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-4">Select Payment Method</p>
                  
                  {[
                    { id: 'upi', name: 'UPI / QR', icon: Zap, color: 'text-green-500' },
                    { id: 'card', name: 'Card', icon: CreditCard, color: 'text-blue-500' },
                    { id: 'netbanking', name: 'Netbanking', icon: Building2, color: 'text-indigo-500' },
                    { id: 'wallet', name: 'Wallet', icon: Wallet, color: 'text-orange-500' },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`w-full flex items-center p-4 rounded-xl border-2 transition-all ${
                        selectedMethod === method.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-slate-200 bg-white hover:border-blue-200'
                      }`}
                    >
                      <method.icon className={`w-6 h-6 ${method.color} mr-4`} />
                      <span className="font-medium text-slate-700">{method.name}</span>
                      {selectedMethod === method.id && (
                        <div className="ml-auto w-4 h-4 rounded-full border-4 border-blue-500"></div>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}

              {step === 'processing' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-white"
                >
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                  <h3 className="text-lg font-bold text-slate-800">Processing Payment</h3>
                  <p className="text-slate-500 text-sm mt-2 text-center px-8">
                    Please do not close this window or press back button.
                  </p>
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-white"
                >
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">Payment Successful!</h3>
                  <p className="text-slate-500 text-sm mt-2">Redirecting...</p>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            {step === 'methods' && (
              <div className="p-6 bg-white border-t border-slate-100">
                <button
                  onClick={handlePay}
                  disabled={!selectedMethod}
                  className={`w-full py-4 rounded-xl font-bold text-white transition-all flex items-center justify-center ${
                    selectedMethod 
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20' 
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 mr-2" />
                  Pay ₹{amount}
                </button>
                <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center">
                  <Lock className="w-3 h-3 mr-1" /> Secured by Razorpay
                </p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
