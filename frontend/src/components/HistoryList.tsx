import { AnalysisWithRecommendations } from '../lib/types';
import { Trash2 } from 'lucide-react';

interface HistoryListProps {
  analyses: AnalysisWithRecommendations[];
  onSelect: (analysis: AnalysisWithRecommendations) => void;
  onDelete: (id: string) => void;
  onNextPage?: () => void;
  onPrevPage?: () => void;
  hasMore?: boolean;
  currentPage?: number;
  onFilterChange?: (sentiment: string) => void;
  selectedSentiment?: string;
}

export const HistoryList = ({
  analyses,
  onSelect,
  onDelete,
  onNextPage,
  onPrevPage,
  hasMore,
  currentPage = 1,
  onFilterChange,
  selectedSentiment,
}: HistoryListProps) => {
  const sentiments = ['Happy', 'Sad', 'Energetic', 'Calm', 'Tense', 'Romantic', 'Dark', 'Uplifting'];

  return (
    <div className="w-full max-w-4xl mx-auto">
      {onFilterChange && (
        <div className="mb-6">
          <select
            value={selectedSentiment || ''}
            onChange={(e) => onFilterChange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Sentiments</option>
            {sentiments.map((sentiment) => (
              <option key={sentiment} value={sentiment}>
                {sentiment}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-4">
        {analyses.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No analysis history found</p>
          </div>
        ) : (
          analyses.map((analysis) => (
            <div
              key={analysis.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onSelect(analysis)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className="px-3 py-1 rounded-full text-sm font-medium text-white bg-blue-600"
                    >
                      {analysis.sentiment_label}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(analysis.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-2">{analysis.text_preview}</p>
                  <p className="text-sm text-gray-500">
                    {analysis.recommendations.length} recommendations
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(analysis.id);
                  }}
                  className="p-2 text-red-500 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {(onNextPage || onPrevPage) && (
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={onPrevPage}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
          >
            Previous
          </button>
          <span className="text-gray-600">Page {currentPage}</span>
          <button
            onClick={onNextPage}
            disabled={!hasMore}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
