
import React, { useState, useCallback } from 'react';
import type { Language, TranslationResult } from './types';
import { SUPPORTED_LANGUAGES } from './constants';
import { getTranslationAndExample } from './services/geminiService';
import LanguageSelector from './components/LanguageSelector';
import ResultCard from './components/ResultCard';
import Loader from './components/Loader';
import ErrorDisplay from './components/ErrorDisplay';

const App: React.FC = () => {
  const [nativeWord, setNativeWord] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<string>(SUPPORTED_LANGUAGES[0].code);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (isNewWord: boolean) => {
    if (!nativeWord.trim()) {
      setError('Please enter a word or phrase.');
      return;
    }

    setIsLoading(true);
    setError(null);
    if(isNewWord) {
      setResult(null);
    }

    try {
      const translationData = await getTranslationAndExample(nativeWord, targetLanguage);
      setResult(translationData);
    } catch (err) {
      console.error(err);
      setError('Failed to get translation. Please check your API key and try again.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [nativeWord, targetLanguage]);

  const handleTranslateClick = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(true);
  };

  const handleGenerateAnotherClick = () => {
    handleSubmit(false);
  };

  const selectedLanguageName = SUPPORTED_LANGUAGES.find(lang => lang.code === targetLanguage)?.name || '';

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
            Language Learner Assistant
          </h1>
          <p className="text-slate-400 mt-2">
            Translate words and get example sentences to learn in context.
          </p>
        </header>

        <main>
          <div className="bg-slate-800 p-6 rounded-xl shadow-2xl border border-slate-700">
            <form onSubmit={handleTranslateClick} className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                value={nativeWord}
                onChange={(e) => setNativeWord(e.target.value)}
                placeholder="Enter a word in Vietnamese..."
                className="flex-grow bg-slate-700 text-white placeholder-slate-400 rounded-lg px-4 py-3 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
              />
              <LanguageSelector
                selectedLanguage={targetLanguage}
                onLanguageChange={setTargetLanguage}
                languages={SUPPORTED_LANGUAGES}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition duration-200 flex items-center justify-center"
              >
                Translate
              </button>
            </form>
          </div>

          <div className="mt-8 min-h-[20rem] flex items-center justify-center">
            {isLoading && <Loader />}
            {error && !isLoading && <ErrorDisplay message={error} />}
            {result && !isLoading && !error && (
              <div className="w-full flex flex-col gap-4 items-center">
                <ResultCard result={result} targetLanguageName={selectedLanguageName} />
                 <button
                    onClick={handleGenerateAnotherClick}
                    disabled={isLoading}
                    className="bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition duration-200"
                  >
                    Generate Another Example
                  </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
