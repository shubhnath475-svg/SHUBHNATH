import { useState, useEffect } from 'react';
import { User, Download, Clock, Settings, LogOut, FileText, Sparkles, TrendingUp, ExternalLink, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export default function Dashboard() {
  const { user, userProfile, logout } = useFirebase();
  const [activeTab, setActiveTab] = useState('overview');
  const [downloads, setDownloads] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const downloadsQuery = query(
      collection(db, `users/${user.uid}/downloads`),
      orderBy('downloadedAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(downloadsQuery, (snapshot) => {
      const downloadsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDownloads(downloadsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/downloads`);
    });

    return () => unsubscribe();
  }, [user]);

  const stats = [
    { label: "Total Downloads", value: downloads.length, icon: Download, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: "Tools Used", value: new Set(downloads.map(d => d.toolName)).size, icon: Settings, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: "AI Tokens Used", value: "450", icon: Sparkles, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden border-2 border-primary/20">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
            <h3 className="font-display font-bold text-slate-900 leading-tight">{user?.displayName || 'User'}</h3>
            <p className="text-slate-500 text-xs mt-1">{userProfile?.role || 'Free Member'}</p>
            <button className="mt-4 w-full py-2 bg-primary/10 text-primary rounded-lg text-sm font-bold hover:bg-primary/20 transition-all">
              Upgrade to Pro
            </button>
          </div>

          <nav className="bg-white p-2 rounded-3xl border border-slate-100 shadow-sm">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${
                activeTab === 'overview' ? 'bg-primary/5 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab('downloads')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${
                activeTab === 'downloads' ? 'bg-primary/5 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Download className="w-5 h-5" />
              <span>Downloads</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-bold transition-all ${
                activeTab === 'history' ? 'bg-primary/5 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span>History</span>
            </button>
            <button 
              onClick={logout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-2xl font-medium mt-4"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-8">
          {activeTab === 'overview' && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                  <motion.div 
                    key={index} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                        <stat.icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-2xl font-display font-bold text-slate-900">{stat.value}</div>
                    <div className="text-slate-500 text-sm">{stat.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Recent Activity */}
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h2 className="text-xl font-display font-bold mb-6 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-primary" />
                  Recent Activity
                </h2>
                <div className="space-y-4">
                  {downloads.length > 0 ? downloads.slice(0, 5).map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary/20 transition-all group">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{item.toolName}</h4>
                          <p className="text-xs text-slate-500 font-medium">
                            {item.downloadedAt?.toDate().toLocaleDateString()} • {item.fileName}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 text-slate-400 group-hover:text-primary transition-colors">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  )) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Clock className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-500 font-medium">No recent activity found.</p>
                      <Link to="/tools" className="text-primary font-bold mt-2 hover:underline inline-block">Start using tools</Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Tools */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-primary to-secondary p-8 rounded-[2.5rem] text-white shadow-xl shadow-primary/20 relative overflow-hidden group">
                  <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-display font-bold mb-2">Upgrade to Premium</h3>
                  <p className="text-white/80 text-sm mb-6 leading-relaxed">Get unlimited AI tokens, ad-free experience, and priority support.</p>
                  <button className="px-6 py-3 bg-white text-primary rounded-xl font-bold text-sm hover:bg-slate-50 transition-all flex items-center">
                    Learn More
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </button>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="text-xl font-display font-bold text-slate-900 mb-4">Recommended for You</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'AI Resume Improver', desc: 'Optimize your resume with AI', path: '/tools/ai-resume-improver' },
                      { name: 'Letter Generator', desc: 'Quickly generate applications', path: '/tools/letter-generator' },
                    ].map((tool, i) => (
                      <Link key={i} to={tool.path} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{tool.name}</h4>
                          <p className="text-xs text-slate-500">{tool.desc}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-primary" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'downloads' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[400px]">
              <h2 className="text-2xl font-display font-bold mb-8 flex items-center">
                <Download className="w-6 h-6 mr-3 text-primary" />
                Your Downloads
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {downloads.length > 0 ? downloads.map((item, i) => (
                  <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-primary/20 transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
                        <FileText className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary px-2 py-1 rounded-md">
                        PDF
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 mb-1">{item.toolName}</h4>
                    <p className="text-sm text-slate-500 mb-4 truncate">{item.fileName}</p>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{item.downloadedAt?.toDate().toLocaleDateString()}</span>
                      <button className="text-primary font-bold flex items-center hover:underline">
                        Download <Download className="w-3 h-3 ml-1" />
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-20">
                    <Download className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-500">No downloads yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[400px]">
              <h2 className="text-2xl font-display font-bold mb-8 flex items-center">
                <Clock className="w-6 h-6 mr-3 text-primary" />
                Usage History
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-4 font-bold text-slate-400 text-sm uppercase tracking-wider">Tool</th>
                      <th className="pb-4 font-bold text-slate-400 text-sm uppercase tracking-wider">File Name</th>
                      <th className="pb-4 font-bold text-slate-400 text-sm uppercase tracking-wider">Date</th>
                      <th className="pb-4 font-bold text-slate-400 text-sm uppercase tracking-wider text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {downloads.length > 0 ? downloads.map((item, i) => (
                      <tr key={i} className="group">
                        <td className="py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center text-primary">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-900">{item.toolName}</span>
                          </div>
                        </td>
                        <td className="py-4 text-slate-600 text-sm">{item.fileName}</td>
                        <td className="py-4 text-slate-500 text-sm">{item.downloadedAt?.toDate().toLocaleDateString()}</td>
                        <td className="py-4 text-right">
                          <button className="text-slate-400 hover:text-primary transition-colors">
                            <Download className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="py-20 text-center text-slate-500">No history available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
