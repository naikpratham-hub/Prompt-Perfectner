import React, { useState, useCallback, useEffect } from 'react';
import { ModelType, HistoryItem } from './types';
import { refinePrompt } from './services/geminiService';
import InputForm from './components/InputForm';
import PromptCard from './components/PromptCard';
import LoadingSpinner from './components/LoadingSpinner';
import HistorySidebar from './components/HistorySidebar';
import { SunIcon, MoonIcon } from './components/Icons';

const App: React.FC = () => {
  const [initialPrompt, setInitialPrompt] = useState<string>('');
  const [modelType, setModelType] = useState<ModelType>(ModelType.TEXT);
  const [refinedPrompts, setRefinedPrompts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [allCopied, setAllCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryVisible, setIsHistoryVisible] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
        const storedTheme = localStorage.getItem('theme');
        if (storedTheme === 'light' || storedTheme === 'dark') {
            return storedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('promptHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    const lightThemeSheet = document.getElementById('prism-theme-light') as HTMLLinkElement;
    const darkThemeSheet = document.getElementById('prism-theme-dark') as HTMLLinkElement;

    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
    
    if (lightThemeSheet && darkThemeSheet) {
        lightThemeSheet.disabled = theme === 'dark';
        darkThemeSheet.disabled = theme === 'light';
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleSubmit = useCallback(async () => {
    if (!initialPrompt.trim()) {
      setError('Please enter a prompt to refine.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setRefinedPrompts([]);

    try {
      const results = await refinePrompt(initialPrompt, modelType);
      setRefinedPrompts(results);

      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        initialPrompt,
        modelType,
        refinedPrompts: results,
      };
      
      setHistory(prevHistory => {
        const updatedHistory = [newHistoryItem, ...prevHistory];
        try {
          localStorage.setItem('promptHistory', JSON.stringify(updatedHistory));
        } catch (error) {
          console.error("Failed to save history to localStorage", error);
        }
        return updatedHistory;
      });

    } catch (err) {
      console.error(err);
      setError('Failed to refine prompt. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [initialPrompt, modelType]);
  
  const handleCopyAll = useCallback(() => {
    if (refinedPrompts.length === 0) return;
    
    const allPromptsText = refinedPrompts.join('\n\n---\n\n');
    navigator.clipboard.writeText(allPromptsText).then(() => {
        setAllCopied(true);
        setTimeout(() => setAllCopied(false), 2000);
    });
  }, [refinedPrompts]);

  const handleHistorySelect = (item: HistoryItem) => {
    setInitialPrompt(item.initialPrompt);
    setModelType(item.modelType);
    setRefinedPrompts(item.refinedPrompts);
    setError(null);
    setIsHistoryVisible(false); // Close sidebar on selection
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('promptHistory');
    } catch (error) {
      console.error("Failed to clear history from localStorage", error);
    }
  };

  const handleUpdateHistoryItem = (updatedItem: HistoryItem) => {
    setHistory(prevHistory => {
      const updatedHistory = prevHistory.map(item =>
        item.id === updatedItem.id ? updatedItem : item
      );
      try {
        localStorage.setItem('promptHistory', JSON.stringify(updatedHistory));
      } catch (error) {
        console.error("Failed to save updated history to localStorage", error);
      }
      return updatedHistory;
    });
  };


  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
            <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-indigo-500"
                aria-label="Toggle theme"
            >
              {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
            </button>
            <div className="text-center">
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-600">
                    Prompt Perfector
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">
                    Transform your simple ideas into powerful, detailed AI prompts.
                </p>
            </div>
            <button
                onClick={() => setIsHistoryVisible(true)}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-indigo-500"
                aria-label="View history"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </button>
        </header>

        <main>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <InputForm
              initialPrompt={initialPrompt}
              setInitialPrompt={setInitialPrompt}
              modelType={modelType}
              setModelType={setModelType}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>

          {error && (
            <div className="mt-6 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-center">
              <p>{error}</p>
            </div>
          )}

          <div className="mt-8">
            {isLoading && <LoadingSpinner />}
            
            {refinedPrompts.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                  <h2 className="text-2xl font-semibold">Refined Prompts</h2>
                  <button
                    onClick={handleCopyAll}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-indigo-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 4.625-2.25-2.25m0 0-2.25 2.25M15.75 12V5.25" />
                    </svg>
                    {allCopied ? 'Copied!' : 'Copy All'}
                  </button>
                </div>

                {refinedPrompts.map((prompt, index) => (
                  <PromptCard key={index} promptText={prompt} modelType={modelType} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
      <HistorySidebar 
        isVisible={isHistoryVisible}
        history={history}
        onSelect={handleHistorySelect}
        onClear={handleClearHistory}
        onClose={() => setIsHistoryVisible(false)}
        onUpdate={handleUpdateHistoryItem}
      />
    </div>
  );
};

export default App;