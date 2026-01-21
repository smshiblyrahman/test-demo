import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface TextPreviewProps {
  extractedText: string;
  confidence: number;
  onTextChange?: (text: string) => void;
  onAnalyze: () => void;
  loading?: boolean;
}

export const TextPreview = ({
  extractedText,
  confidence,
  onTextChange,
  onAnalyze,
  loading,
}: TextPreviewProps) => {
  const [text, setText] = useState(extractedText);

  useEffect(() => {
    setText(extractedText);
  }, [extractedText]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    onTextChange?.(newText);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Extracted Text</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Confidence: {confidence}%</span>
          </div>
        </div>
        <textarea
          value={text}
          onChange={handleChange}
          className="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Extracted text will appear here..."
        />
        <div className="mt-2 text-sm text-gray-500">
          {text.length} characters
        </div>
      </div>
      <button
        onClick={onAnalyze}
        disabled={!text.trim() || loading}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Analyze Sentiment
          </>
        )}
      </button>
    </div>
  );
};
