import { FileCode, Shield, Zap, Globe } from 'lucide-react';

export default function API() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-16">
        <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-6">
          <FileCode className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">StudyToolsHub API</h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Integrate our powerful student tools directly into your own applications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <Shield className="w-10 h-10 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Secure & Reliable</h3>
          <p className="text-slate-600">Enterprise-grade security and 99.9% uptime for your integrations.</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <Zap className="w-10 h-10 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Fast Performance</h3>
          <p className="text-slate-600">Low-latency endpoints optimized for speed and efficiency.</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <Globe className="w-10 h-10 text-primary mb-6" />
          <h3 className="text-xl font-bold mb-4">Global Access</h3>
          <p className="text-slate-600">Access our tools from anywhere in the world with ease.</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-12 text-white">
        <h2 className="text-3xl font-bold mb-8">Coming Soon</h2>
        <p className="text-slate-400 mb-8 max-w-xl">
          We are currently in private beta. Sign up for the waitlist to be the first to know when our API is publicly available.
        </p>
        <button className="px-8 py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary transition-all">
          Join Waitlist
        </button>
      </div>
    </div>
  );
}
