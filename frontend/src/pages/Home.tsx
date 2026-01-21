import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Music, Sparkles } from 'lucide-react';

export const Home = () => {
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-8">
            <div className="bg-blue-600 p-4 rounded-full">
              <Music size={64} className="text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Mood-Based Music Recommender
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Upload an image, extract text, analyze sentiment, and discover music that matches your mood
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            {user ? (
              <Link
                to="/analyze"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles size={24} />
                Start Analyzing
              </Link>
            ) : (
              <Link
                to="/auth"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">📸</div>
              <h3 className="text-xl font-semibold mb-2">Upload Image</h3>
              <p className="text-gray-600">
                Upload an image containing text. We'll extract it using OCR technology.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">🎭</div>
              <h3 className="text-xl font-semibold mb-2">Analyze Sentiment</h3>
              <p className="text-gray-600">
                Our AI analyzes the text to understand the mood and emotions.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-4">🎵</div>
              <h3 className="text-xl font-semibold mb-2">Get Recommendations</h3>
              <p className="text-gray-600">
                Discover music from Spotify that matches your detected mood.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
