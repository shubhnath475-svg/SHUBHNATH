import { BookOpen, Mail, Phone, MapPin, Github, Twitter, Linkedin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary p-2 rounded-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">StudyTools<span className="text-primary">Hub</span></span>
            </Link>
            <p className="text-slate-400 leading-relaxed">
              Empowering Indian students with the best digital tools to excel in their studies and career. Fast, free, and easy to use.
            </p>
            <div className="flex space-x-4">
              <a href="https://twitter.com/studytoolshub" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors hover:scale-110 transform duration-200"><Twitter className="w-5 h-5" /></a>
              <a href="https://github.com/studytoolshub" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors hover:scale-110 transform duration-200"><Github className="w-5 h-5" /></a>
              <a href="https://linkedin.com/company/studytoolshub" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors hover:scale-110 transform duration-200"><Linkedin className="w-5 h-5" /></a>
              <a href="https://whatsapp.com/channel/0029Vb7SELqDeOMySHu4KC1n" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors hover:scale-110 transform duration-200"><MessageCircle className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-display font-bold mb-6">Quick Links</h3>
            <ul className="space-y-4">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/tools" className="hover:text-primary transition-colors">All Tools</Link></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Popular Tools */}
          <div>
            <h3 className="text-white font-display font-bold mb-6">Popular Tools</h3>
            <ul className="space-y-4">
              <li><Link to="/tools/resume-builder" className="hover:text-primary transition-colors">Resume Builder</Link></li>
              <li><Link to="/tools/photo-maker" className="hover:text-primary transition-colors">Passport Photo Maker</Link></li>
              <li><Link to="/tools/admit-card" className="hover:text-primary transition-colors">Admit Card Generator</Link></li>
              <li><Link to="/tools/ai-notes" className="hover:text-primary transition-colors">AI Notes Generator</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-display font-bold mb-6">Contact</h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span>skcybercafe0978@gmail.com</span>
              </li>
              <li className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span>+91 90657 13224</span>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>Bihar, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          <p>© {new Date().getFullYear()} Study Tools Hub. All rights reserved. Made with ❤️ for Indian Students.</p>
        </div>
      </div>
    </footer>
  );
}
