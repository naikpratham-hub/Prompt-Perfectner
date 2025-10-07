import React, { useState, useEffect } from 'react';
import { getFeedbackData } from '../services/feedbackService';
import { FeedbackItem, ModelType } from '../types';
import { MODEL_TYPE_OPTIONS } from '../constants';
import { ThumbsUpIcon, ThumbsDownIcon } from './Icons';

interface ModelStats {
  likes: number;
  dislikes: number;
}

interface AnalyticsData {
  [key: string]: ModelStats | number;
  total: number;
}

interface FeedbackAnalyticsProps {
    isVisible: boolean;
}

const FeedbackAnalytics: React.FC<FeedbackAnalyticsProps> = ({ isVisible }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [maxFeedbackCount, setMaxFeedbackCount] = useState<number>(1);

  useEffect(() => {
    // Only calculate when the sidebar is visible to ensure data is fresh
    if (isVisible) {
      const feedbackData = getFeedbackData();

      const initialStats: AnalyticsData = {
        [ModelType.TEXT]: { likes: 0, dislikes: 0 },
        [ModelType.IMAGE]: { likes: 0, dislikes: 0 },
        [ModelType.CODE]: { likes: 0, dislikes: 0 },
        total: 0,
      };

      const calculatedStats = feedbackData.reduce((acc, item: FeedbackItem) => {
        const modelStats = acc[item.modelType] as ModelStats;
        if (modelStats) {
          if (item.feedback === 'like') {
            modelStats.likes += 1;
          } else {
            modelStats.dislikes += 1;
          }
        }
        acc.total = (acc.total as number) + 1;
        return acc;
      }, initialStats);
      
      let max = 0;
      MODEL_TYPE_OPTIONS.forEach(({ value: modelType }) => {
        const stats = calculatedStats[modelType] as ModelStats;
        if (stats.likes > max) max = stats.likes;
        if (stats.dislikes > max) max = stats.dislikes;
      });
      setMaxFeedbackCount(max > 0 ? max : 1);

      setAnalytics(calculatedStats);
    }
  }, [isVisible]);

  if (!analytics) {
    return null; // Don't render until calculated
  }

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">Feedback Analytics</h3>
      {analytics.total === 0 ? (
        <p className="text-xs text-center text-gray-500 dark:text-gray-400 py-4">
          No feedback has been recorded yet.
        </p>
      ) : (
        <div className="space-y-4">
          {MODEL_TYPE_OPTIONS.map(({ value: modelType, label }) => {
            const stats = analytics[modelType] as ModelStats;
            const likePercentage = (stats.likes / maxFeedbackCount) * 100;
            const dislikePercentage = (stats.dislikes / maxFeedbackCount) * 100;

            return (
                <div key={modelType}>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 truncate">{label.split('(')[0]}</p>
                    <div className="space-y-1.5">
                        <div className="flex items-center space-x-2 text-xs text-gray-700 dark:text-gray-300">
                            <ThumbsUpIcon className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" isActive={true} />
                            <div className="flex-grow bg-gray-200 dark:bg-gray-700 rounded-full h-4 relative">
                                <div 
                                    className="bg-green-500 h-4 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${likePercentage}%` }}
                                ></div>
                            </div>
                            <span className="font-mono font-semibold w-6 text-right">{stats.likes}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-gray-700 dark:text-gray-300">
                            <ThumbsDownIcon className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0" isActive={true} />
                            <div className="flex-grow bg-gray-200 dark:bg-gray-700 rounded-full h-4 relative">
                                <div 
                                    className="bg-red-500 h-4 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${dislikePercentage}%` }}
                                ></div>
                            </div>
                            <span className="font-mono font-semibold w-6 text-right">{stats.dislikes}</span>
                        </div>
                    </div>
                </div>
            );
        })}
        </div>
      )}
    </div>
  );
};

export default FeedbackAnalytics;