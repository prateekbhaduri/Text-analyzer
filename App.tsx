/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { HomeMenu } from './components/Hero';
import { InputArea } from './components/InputArea';
import { ResultsDashboard } from './components/LivePreview';
import { CreationHistory, AnalysisHistoryItem } from './components/CreationHistory';
import { analyzeText, AnalysisType, AnalysisResult } from './services/gemini';

const App: React.FC = () => {
  const [view, setView] = useState<'menu' | 'input' | 'result'>('menu');
  const [selectedType, setSelectedType] = useState<AnalysisType | null>(null);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);

  // Load history
  useEffect(() => {
    const saved = localStorage.getItem('text_analysis_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem('text_analysis_history', JSON.stringify(history));
  }, [history]);

  const handleSelectOption = (type: AnalysisType) => {
    setSelectedType(type);
    setView('input');
    setCurrentResult(null);
  };

  const handleAnalyze = async (text: string) => {
    if (!selectedType) return;
    
    setIsAnalyzing(true);
    setView('result');

    try {
      const result = await analyzeText(text, selectedType);
      setCurrentResult(result);
      
      // Add to history
      const historyItem: AnalysisHistoryItem = {
        id: crypto.randomUUID(),
        type: selectedType,
        summary: result.summary,
        timestamp: new Date().toISOString(), // Use string for storage safety
        fullResult: result
      };
      
      setHistory(prev => [historyItem, ...prev].slice(0, 10)); // Keep last 10
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again.");
      setView('input');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setView('menu');
    setSelectedType(null);
    setCurrentResult(null);
  };

  const handleBackToInput = () => {
    setView('input');
    setCurrentResult(null); // Clear result to show loading state if we were to re-analyze, though usually we just show input
  };

  const handleSelectHistory = (item: AnalysisHistoryItem) => {
      setSelectedType(item.type);
      setCurrentResult(item.fullResult);
      setView('result');
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-950 bg-dot-grid text-zinc-50 relative flex flex-col overflow-hidden">
      
      {/* Background Gradient Spotlights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <main className="flex-1 flex flex-col w-full max-w-5xl mx-auto px-4 relative z-10 py-10">
        
        {/* Navigation / Header */}
        <header className="flex items-center justify-between mb-8">
            <button 
                onClick={handleReset}
                className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
            >
                Text Insights AI
            </button>
            {view !== 'menu' && (
                <button 
                    onClick={handleReset}
                    className="text-sm text-zinc-500 hover:text-white transition-colors"
                >
                    Back to Menu
                </button>
            )}
        </header>

        {/* Views */}
        <div className="flex-1 relative">
            
            {/* Menu View */}
            {view === 'menu' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <HomeMenu onSelectOption={handleSelectOption} />
                    <div className="mt-20">
                        <CreationHistory history={history} onSelect={handleSelectHistory} />
                    </div>
                </div>
            )}

            {/* Input View */}
            {view === 'input' && selectedType && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-500 h-full flex flex-col items-center justify-center">
                    <div className="w-full max-w-2xl">
                        <div className="mb-6 text-center">
                            <span className="inline-block px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-xs font-mono uppercase tracking-widest text-zinc-400 mb-4">
                                {selectedType === 'ner' ? 'Named Entity Recognition' : `${selectedType} Analysis`}
                            </span>
                            <h2 className="text-3xl font-bold text-white">Input Text</h2>
                        </div>
                        <InputArea 
                            onAnalyze={handleAnalyze} 
                            isAnalyzing={isAnalyzing} 
                            analysisType={selectedType}
                        />
                    </div>
                </div>
            )}

            {/* Results View (Handled by component overlay or inline) */}
            {view === 'result' && (
                <ResultsDashboard 
                    result={currentResult} 
                    isLoading={isAnalyzing} 
                    onReset={handleBackToInput}
                    analysisType={selectedType!}
                />
            )}

        </div>
      </main>
    </div>
  );
};

export default App;