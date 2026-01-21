import { useState } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { TextPreview } from '../components/TextPreview';
import { SentimentDisplay } from '../components/SentimentDisplay';
import { MusicRecommendations } from '../components/MusicRecommendations';
import { useAnalysis } from '../hooks/useAnalysis';
import { useAnalysisStore } from '../stores/analysisStore';
import { SentimentResult, Track } from '../lib/types';
import { CheckCircle } from 'lucide-react';

type Step = 'upload' | 'text' | 'sentiment' | 'recommendations';

export const Analyze = () => {
  const [step, setStep] = useState<Step>('upload');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [currentText, setCurrentText] = useState('');
  const { uploadImage, analyzeSentiment, getRecommendations, completeAnalysis, loading, error } = useAnalysis();
  const { setExtractedText, setSentiment, setRecommendations, recommendations } = useAnalysisStore();

  const handleImageSelect = async (file: File) => {
    setSelectedImage(file);
    try {
      const result = await uploadImage(file);
      setExtractedText(result.text, result.confidence);
      setCurrentText(result.text);
      setStep('text');
    } catch (err) {
      console.error('Failed to upload image:', err);
    }
  };

  const handleAnalyzeSentiment = async () => {
    if (!currentText.trim()) return;
    
    try {
      const sentiment = await analyzeSentiment(currentText);
      setSentiment(sentiment);
      setStep('sentiment');
    } catch (err) {
      console.error('Failed to analyze sentiment:', err);
    }
  };

  const handleGetRecommendations = async () => {
    const sentiment = useAnalysisStore.getState().sentiment;
    if (!sentiment) return;

    try {
      const tracks = await getRecommendations(
        sentiment.label,
        sentiment.valence,
        sentiment.arousal
      );
      setRecommendations(tracks);
      setStep('recommendations');
    } catch (err) {
      console.error('Failed to get recommendations:', err);
    }
  };

  const handleCompleteAnalysis = async () => {
    if (!selectedImage) return;

    try {
      const result = await completeAnalysis(selectedImage);
      setSentiment(result.analysis.sentiment);
      setRecommendations(result.recommendations);
      setExtractedText(result.analysis.extractedText, result.analysis.confidence);
      setStep('recommendations');
    } catch (err) {
      console.error('Failed to complete analysis:', err);
    }
  };

  const handleToggleFavorite = async (trackId: string) => {
    // Optimistic update
    const updated = recommendations.map(track =>
      track.id === trackId ? { ...track, isFavorited: !track.isFavorited } : track
    );
    setRecommendations(updated);
  };

  const steps = [
    { id: 'upload', label: 'Upload Image' },
    { id: 'text', label: 'Review Text' },
    { id: 'sentiment', label: 'Sentiment Analysis' },
    { id: 'recommendations', label: 'Music Recommendations' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Progress Indicator */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex items-center justify-between">
            {steps.map((s, index) => (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      index <= currentStepIndex
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {index < currentStepIndex ? <CheckCircle size={24} /> : index + 1}
                  </div>
                  <span className="mt-2 text-sm text-gray-600">{s.label}</span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-1 flex-1 mx-2 ${
                      index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-4xl mx-auto mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Step Content */}
        <div className="max-w-6xl mx-auto">
          {step === 'upload' && (
            <div>
              <h1 className="text-3xl font-bold text-center mb-8">Upload an Image</h1>
              <ImageUploader
                onImageSelect={handleImageSelect}
                selectedImage={selectedImage}
                onRemove={() => {
                  setSelectedImage(null);
                  setStep('upload');
                }}
                loading={loading}
              />
            </div>
          )}

          {step === 'text' && (
            <div>
              <h1 className="text-3xl font-bold text-center mb-8">Review Extracted Text</h1>
              <TextPreview
                extractedText={useAnalysisStore.getState().extractedText}
                confidence={useAnalysisStore.getState().confidence}
                onTextChange={setCurrentText}
                onAnalyze={handleAnalyzeSentiment}
                loading={loading}
              />
            </div>
          )}

          {step === 'sentiment' && (
            <div>
              <h1 className="text-3xl font-bold text-center mb-8">Sentiment Analysis</h1>
              {useAnalysisStore.getState().sentiment && (
                <>
                  <SentimentDisplay sentiment={useAnalysisStore.getState().sentiment!} />
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleGetRecommendations}
                      disabled={loading}
                      className="bg-green-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {loading ? 'Loading...' : 'Get Music Recommendations'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 'recommendations' && (
            <div>
              <h1 className="text-3xl font-bold text-center mb-8">Your Music Recommendations</h1>
              <MusicRecommendations
                tracks={recommendations}
                onToggleFavorite={handleToggleFavorite}
                loading={loading}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
