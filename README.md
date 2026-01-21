# Mood-Based Music Recommender

A full-stack TypeScript application that analyzes images to extract text, performs sentiment analysis, and recommends music based on the detected mood.

## Features

- 📸 Image upload with OCR text extraction
- 🎭 Sentiment analysis using Hugging Face AI
- 🎵 Music recommendations from Spotify
- 📊 Visual sentiment analysis with radar charts
- 💾 Analysis history with favorites
- 🔐 Secure authentication with Supabase

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management
- React Router for navigation
- Axios for API calls

### Backend
- Express.js with TypeScript
- Supabase for database and authentication
- Tesseract.js for OCR
- Hugging Face API for sentiment analysis
- Spotify Web API for music recommendations

## Project Structure

```
.
├── frontend/          # React frontend application
├── backend/          # Express.js backend API
├── .env.example      # Environment variables template
└── README.md         # This file
```

## Local Development Setup

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Hugging Face API token
- Spotify Developer account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` files in both frontend and backend
   - Fill in all required values

4. Set up Supabase:
   - Create a new Supabase project
   - Run the SQL schema from the PRD in Supabase SQL Editor
   - Copy project URL and anon key to environment variables

5. Start development servers:
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev

   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

## Environment Variables

### Frontend (.env)
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:5000
```

### Backend (.env)
```
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
HUGGING_FACE_API_KEY=your_huggingface_token
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
CORS_ORIGIN=http://localhost:5173
```

## API Endpoints

### Analysis
- `POST /api/analysis/extract-text` - Extract text from image
- `POST /api/analysis/sentiment` - Analyze text sentiment
- `POST /api/analysis/recommend` - Get music recommendations
- `POST /api/analysis/complete` - Complete analysis pipeline

### History
- `GET /api/history` - Get analysis history
- `GET /api/history/:id` - Get analysis details
- `DELETE /api/history/:id` - Delete analysis
- `PATCH /api/history/:analysisId/favorite/:trackId` - Toggle favorite

## Deployment

### Frontend (Vercel)
1. Connect repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy

### Backend (Railway/Render)
1. Connect repository
2. Set environment variables
3. Configure build command: `npm run build`
4. Configure start command: `npm start`
5. Deploy

## Troubleshooting

### Common Issues

1. **CORS errors**: Ensure `CORS_ORIGIN` matches your frontend URL
2. **Authentication failures**: Verify Supabase credentials
3. **OCR not working**: Check image format and size limits
4. **Spotify API errors**: Verify client credentials and token refresh

## License

MIT
