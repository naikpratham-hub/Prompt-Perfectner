import React from 'react';
import { ModelType } from '../types';
import { MODEL_TYPE_OPTIONS } from '../constants';

interface InputFormProps {
  initialPrompt: string;
  setInitialPrompt: (value: string) => void;
  modelType: ModelType;
  setModelType: (value: ModelType) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({
  initialPrompt,
  setInitialPrompt,
  modelType,
  setModelType,
  onSubmit,
  isLoading,
}) => {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  
  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div>
        <label htmlFor="initial-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Your Simple Prompt
        </label>
        <textarea
          id="initial-prompt"
          rows={4}
          className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-3 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
          placeholder="e.g., a futuristic city at night"
          value={initialPrompt}
          onChange={(e) => setInitialPrompt(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Target AI Model Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {MODEL_TYPE_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => setModelType(option.value)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-indigo-500 ${
                modelType === option.value
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="text-center">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg"
        >
          {isLoading ? 'Refining...' : 'Refine Prompt'}
          {isLoading && (
            <svg className="animate-spin -mr-1 ml-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
        </button>
      </div>
    </form>
  );
};

export default InputForm;