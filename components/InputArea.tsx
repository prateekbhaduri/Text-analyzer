/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { PaperAirplaneIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { AnalysisType } from '../services/gemini';

interface InputAreaProps {
  onAnalyze: (text: string) => void;
  isAnalyzing: boolean;
  analysisType: AnalysisType;
}

export const InputArea: React.FC<InputAreaProps> = ({ onAnalyze, isAnalyzing, analysisType }) => {
  const [text, setText] = useState('');
  
  const MAX_WORDS = 400;
  
  const getWordCount = (str: string) => {
    return str.trim().split(/\s+/).filter(w => w.length > 0).length;
  };

  const wordCount = getWordCount(text);
  const isOverLimit = wordCount > MAX_WORDS;
  const isEmpty = text.trim().length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmpty && !isOverLimit && !isAnalyzing) {
      onAnalyze(text);
    }
  };

  const getPlaceholder = () => {
    switch (analysisType) {
        case 'sentiment': return "Paste customer reviews, feedback, or any text to check its sentiment...";
        case 'emotion': return "Enter a story, message, or diary entry to detect underlying emotions...";
        case 'ner': return "Paste an article or document to extract people, organizations, and locations...";
        default: return "Enter text here...";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full relative group">
      <div className={`
        relative overflow-hidden rounded-2xl border transition-all duration-300 bg-zinc-900/50 backdrop-blur-sm
        ${isOverLimit ? 'border-red-500/50 shadow-red-900/20 shadow-lg' : 'border-zinc-700 hover:border-blue-500/50 hover:shadow-blue-900/20 hover:shadow-lg'}
        ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}
      `}>
        
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={getPlaceholder()}
          className="w-full h-64 p-6 bg-transparent text-lg text-zinc-200 placeholder-zinc-600 focus:outline-none resize-none font-medium leading-relaxed"
          disabled={isAnalyzing}
        />

        {/* Footer of the input box */}
        <div className="px-6 py-4 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between">
            <div className={`text-xs font-mono transition-colors ${isOverLimit ? 'text-red-400 font-bold' : 'text-zinc-500'}`}>
                {wordCount} / {MAX_WORDS} words
            </div>

            <div className="flex items-center space-x-4">
                {isOverLimit && (
                    <span className="flex items-center text-red-400 text-xs font-medium animate-pulse">
                        <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                        Limit Exceeded
                    </span>
                )}
                
                <button
                    type="submit"
                    disabled={isEmpty || isOverLimit || isAnalyzing}
                    className={`
                        flex items-center space-x-2 px-6 py-2 rounded-lg font-medium text-sm transition-all
                        ${isEmpty || isOverLimit 
                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                            : 'bg-white text-black hover:bg-zinc-200 hover:scale-105 active:scale-95 shadow-lg shadow-white/10'
                        }
                    `}
                >
                    {isAnalyzing ? (
                        <div className="w-5 h-5 border-2 border-zinc-400 border-t-black rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <span>Analyze</span>
                            <PaperAirplaneIcon className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </div>
      </div>
    </form>
  );
};