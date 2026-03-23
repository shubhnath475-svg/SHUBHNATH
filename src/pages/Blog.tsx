import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';

export default function Blog() {
  const posts = [
    {
      id: 1,
      title: "How to Build a Professional Resume in 2026",
      excerpt: "Learn the latest trends in resume building and how to stand out to Indian recruiters.",
      author: "Rahul Sharma",
      date: "Mar 15, 2026",
      image: "https://picsum.photos/seed/resume/800/500",
      category: "Career Advice"
    },
    {
      id: 2,
      title: "Top 10 Study Tools Every Indian Student Needs",
      excerpt: "A comprehensive guide to the best digital tools that can help you ace your exams.",
      author: "Priya Patel",
      date: "Mar 10, 2026",
      image: "https://picsum.photos/seed/study/800/500",
      category: "Productivity"
    },
    {
      id: 3,
      title: "Preparing for Board Exams: A 30-Day Strategy",
      excerpt: "Effective tips and tricks to manage your time and subjects for the upcoming board exams.",
      author: "Dr. Amit Verma",
      date: "Mar 05, 2026",
      image: "https://picsum.photos/seed/exam/800/500",
      category: "Exams"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">Student Blog</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Insights, tips, and guides to help you navigate your academic journey and career.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {posts.map((post) => (
          <article key={post.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm card-hover flex flex-col">
            <div className="relative h-56 overflow-hidden">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {post.category}
                </span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex items-center space-x-4 text-slate-400 text-sm mb-4">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {post.date}
                </div>
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-1" />
                  {post.author}
                </div>
              </div>
              
              <h2 className="text-xl font-display font-bold text-slate-900 mb-4 leading-tight hover:text-primary transition-colors">
                <Link to={`/blog/${post.id}`}>{post.title}</Link>
              </h2>
              
              <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1">
                {post.excerpt}
              </p>
              
              <Link to={`/blog/${post.id}`} className="inline-flex items-center text-primary font-bold text-sm group">
                Read Full Article
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Newsletter */}
      <div className="mt-24 bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <h2 className="text-3xl md:text-4xl font-display font-bold mb-6 relative z-10">Subscribe to our Newsletter</h2>
        <p className="text-slate-400 mb-10 max-w-xl mx-auto relative z-10">
          Get the latest study tips, tool updates, and exam news delivered straight to your inbox.
        </p>
        <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-4 relative z-10">
          <input 
            type="email" 
            placeholder="Enter your email" 
            className="flex-1 px-6 py-4 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-white"
            required
          />
          <button className="px-8 py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary transition-all">
            Subscribe
          </button>
        </form>
      </div>
    </div>
  );
}
