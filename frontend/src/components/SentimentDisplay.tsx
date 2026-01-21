import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { SentimentResult } from '../lib/types';

interface SentimentDisplayProps {
  sentiment: SentimentResult;
}

const moodColors: Record<string, string> = {
  Happy: '#FCD34D',
  Sad: '#60A5FA',
  Energetic: '#F87171',
  Calm: '#34D399',
  Tense: '#A78BFA',
  Romantic: '#F472B6',
  Dark: '#4B5563',
  Uplifting: '#FBBF24',
};

export const SentimentDisplay = ({ sentiment }: SentimentDisplayProps) => {
  const chartData = [
    { subject: 'Valence', value: (sentiment.valence + 1) * 50 }, // Convert -1 to 1 range to 0-100
    { subject: 'Arousal', value: sentiment.arousal * 100 },
    { subject: 'Confidence', value: Math.max(...Object.values(sentiment.scores)) * 100 },
  ];

  const moodColor = moodColors[sentiment.label] || '#6B7280';

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl"
            style={{ backgroundColor: moodColor }}
          >
            {sentiment.label.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{sentiment.label}</h2>
            <p className="text-gray-500">Mood detected</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Emotions</h3>
        <div className="flex flex-wrap gap-2">
          {sentiment.emotions.map((emotion, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
            >
              {emotion}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Sentiment Scores</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {(sentiment.scores.positive * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Positive</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">
              {(sentiment.scores.neutral * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Neutral</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {(sentiment.scores.negative * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">Negative</div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Analysis Chart</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={chartData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} />
            <Radar
              name="Values"
              dataKey="value"
              stroke={moodColor}
              fill={moodColor}
              fillOpacity={0.6}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
