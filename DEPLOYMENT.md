# Study Tools Hub - Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Supabase account with project setup
- Firebase project for authentication
- Gemini API key (optional, for AI features)

## Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Gemini AI (Optional)
GEMINI_API_KEY=your_gemini_api_key

# Razorpay (Optional, for payments)
VITE_RAZORPAY_KEY_ID=your_razorpay_key
```

## Database Setup

The database is already configured with Supabase. The schema includes:

- **user_profiles**: User account information
- **user_downloads**: Download history tracking
- **notices**: System-wide announcements

All tables have Row Level Security (RLS) enabled for data protection.

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Features

### Core Tools (Free)
- Resume Builder
- Passport Photo Maker
- Admit Card Generator
- Time Table Generator
- ID Card Maker
- Certificate Generator
- Marksheet Generator
- Letter Generator

### AI-Powered Tools
- AI Notes Generator
- Quiz Generator
- AI Resume Improver
- AI Photo Enhancer
- Background Remover
- Signature Maker

### PDF Tools Suite
- Merge PDF
- Split PDF
- Compress PDF
- Rotate PDF
- Watermark
- Add/Remove Background
- Delete Pages
- Extract Pages
- And 10+ more tools

## Production Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Deploy the 'dist' folder
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## Performance Optimizations

- Code splitting implemented for vendor chunks
- React, Firebase, PDF tools separated into different bundles
- Image optimization with lazy loading
- Route-based code splitting

## Security Features

- Row Level Security on all database tables
- Firebase Authentication integration
- Secure API key management
- CORS protection
- Input validation and sanitization

## Support

For issues or questions, contact:
- Email: skcybercafe0978@gmail.com
- Phone: +91 90657 13224

## License

All rights reserved. Study Tools Hub © 2026
