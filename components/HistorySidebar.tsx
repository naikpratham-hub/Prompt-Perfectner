import React, { useState } from 'react';
import { HistoryItem } from '../types';
import FeedbackAnalytics from './FeedbackAnalytics';
import { EditIcon } from './Icons';

interface HistorySidebarProps {
  isVisible: boolean;
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onClose: () => void;
  onUpdate: (item: HistoryItem) => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ isVisible, history, onSelect, onClear, onClose, onUpdate }) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editedPromptText, setEditedPromptText] = useState<string>('');

  const handleEditClick = (item: HistoryItem) => {
    setEditingItemId(item.id);
    setEditedPromptText(item.initialPrompt);
  };

  const handleCancelClick = () => {
    setEditingItemId(null);
    setEditedPromptText('');
  };

  const handleSaveClick = (originalItem: HistoryItem) => {
    if (!editedPromptText.trim()) return;

    const updatedItem = { ...originalItem, initialPrompt: editedPromptText };
    onUpdate(updatedItem);
    onSelect(updatedItem); // Reload into main view
    setEditingItemId(null);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 shadow-xl z-50 transform transition-all duration-300 ease-in-out flex flex-col ${
          isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-heading"
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <h2 id="history-heading" className="text-xl font-semibold">Prompt History</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-white transition-colors"
            aria-label="Close history"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <FeedbackAnalytics isVisible={isVisible} />

        <div className="flex-grow overflow-y-auto">
          {history.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 p-8">
              <p>Your prompt history is empty.</p>
              <p className="text-sm mt-2">Refined prompts will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {history.map((item) => (
                <li key={item.id} className="relative group">
                  {editingItemId === item.id ? (
                    <div className="p-4 bg-gray-100 dark:bg-gray-700/50">
                        <textarea
                            value={editedPromptText}
                            onChange={(e) => setEditedPromptText(e.target.value)}
                            rows={3}
                            className="w-full bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md p-2 text-sm text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                        />
                        <div className="flex justify-end space-x-2 mt-2">
                            <button onClick={handleCancelClick} className="px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-md transition-colors">Cancel</button>
                            <button onClick={() => handleSaveClick(item)} className="px-3 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors">Save</button>
                        </div>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => onSelect(item)}
                        className="w-full text-left p-4 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{item.initialPrompt}</p>
                        <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>{item.modelType}</span>
                          <span>{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                      </button>
                      <button 
                        onClick={() => handleEditClick(item)}
                        className="absolute top-3 right-3 p-1.5 rounded-full text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-700 dark:hover:text-gray-200 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                        aria-label="Edit prompt"
                      >
                          <EditIcon className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {history.length > 0 && (
          <footer className="p-4 border-t border-gray-200 dark:border-gray-700 sticky bottom-0 bg-white dark:bg-gray-800">
            <button
              onClick={onClear}
              className="w-full px-4 py-2 border border-red-300 dark:border-red-700/50 text-sm font-medium rounded-md text-red-600 dark:text-red-300 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/60 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-red-500 transition-colors"
            >
              Clear All History
            </button>
          </footer>
        )}
      </aside>
    </>
  );
};

export default HistorySidebar;