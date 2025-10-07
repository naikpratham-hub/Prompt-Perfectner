import React, { useState, useEffect, useRef } from 'react';
import { ModelType } from '../types';
import { logFeedback } from '../services/feedbackService';
import { ThumbsUpIcon, ThumbsDownIcon } from './Icons';

// Let TypeScript know Prism will be available on the window object from the CDN script
declare const Prism: any;

interface PromptCardProps {
  promptText: string;
  modelType: ModelType;
}

const PromptCard: React.FC<PromptCardProps> = ({ promptText, modelType }) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'like' | 'dislike' | null>(null);
  const [isFeedbackDisabled, setIsFeedbackDisabled] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Highlight the code block if it's a code prompt and Prism is available
    if (modelType === ModelType.CODE && codeRef.current && typeof Prism !== 'undefined') {
      Prism.highlightElement(codeRef.current);
    }
  }, [promptText, modelType]); // Rerun effect if prompt or type changes

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleFeedback = (newFeedback: 'like' | 'dislike') => {
    if (isFeedbackDisabled) return;

    const isTogglingOff = feedback === newFeedback;
    const finalFeedback = isTogglingOff ? null : newFeedback;
    
    setFeedback(finalFeedback);
    setIsFeedbackDisabled(true);

    if (finalFeedback) {
      logFeedback(promptText, finalFeedback, modelType);
    }

    setTimeout(() => setIsFeedbackDisabled(false), 500);
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-lg shadow-md transition-all hover:border-indigo-500/50 hover:shadow-indigo-500/10 flex flex-col justify-between">
      <div className="flex-grow">
        {modelType === ModelType.CODE ? (
          // For code, use <pre> and <code> for Prism.js to work.
          // The theme from the CDN will style this block automatically.
          <pre className="rounded-md overflow-x-auto text-sm"><code ref={codeRef} className="language-javascript">{promptText}</code></pre>
        ) : (
          // For text/image, use a simple <p> tag
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
            {promptText}
          </p>
        )}
      </div>
      <div className="flex justify-end items-center mt-4 space-x-2">
         <button
          onClick={() => handleFeedback('like')}
          disabled={isFeedbackDisabled}
          className={`p-1.5 rounded-full transition-all duration-150 ease-in-out transform active:scale-125 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${
            feedback === 'like' 
              ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400' 
              : 'text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200'
          }`}
          aria-label="Good prompt"
        >
          <ThumbsUpIcon className="h-5 w-5" isActive={feedback === 'like'} />
        </button>
        <button
          onClick={() => handleFeedback('dislike')}
          disabled={isFeedbackDisabled}
          className={`p-1.5 rounded-full transition-all duration-150 ease-in-out transform active:scale-125 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${
            feedback === 'dislike' 
              ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' 
              : 'text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200'
          }`}
          aria-label="Bad prompt"
        >
          <ThumbsDownIcon className="h-5 w-5" isActive={feedback === 'dislike'} />
        </button>
        
        <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1"></div>
        
        <button
          onClick={handleCopy}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-gray-500 dark:bg-gray-600 hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-indigo-500 transition-colors"
        >
          <svg
            className="-ml-0.5 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {copied ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            )}
          </svg>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  );
};

export default PromptCard;