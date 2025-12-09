/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ClockIcon, DocumentTextIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { AnalysisType, AnalysisResult } from '../services/gemini';

export interface AnalysisHistoryItem {
  id: string;
  type: AnalysisType;
  summary: string;
  timestamp: string;
  fullResult: AnalysisResult;
}

interface CreationHistoryProps {
  history: AnalysisHistoryItem[];
  onSelect: (item: AnalysisHistoryItem) => void;
}

export const CreationHistory: React.FC<CreationHistoryProps> = ({ history, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center space-x-3 mb-4 px-2">
        <ClockIcon className="w-4 h-4 text-zinc-500" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Recent Analyses</h2>
        <div className="h-px flex-1 bg-zinc-800"></div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="group flex flex-col text-left p-4 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-600 rounded-xl transition-all duration-200"
            >
                <div className="flex items-center justify-between mb-3">
                    <div className={`p-1.5 rounded-md border border-white/5 ${
                        item.type === 'sentiment' ? 'bg-blue-500/10 text-blue-400' : 
                        item.type === 'emotion' ? 'bg-purple-500/10 text-purple-400' : 
                        'bg-emerald-500/10 text-emerald-400'
                    }`}>
                        <ChartBarIcon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400">
                        {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                </div>
                
                <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white capitalize mb-1">
                    {item.type} Analysis
                </h3>
                <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed group-hover:text-zinc-400">
                    {item.summary}
                </p>
            </button>
        ))}
      </div>
    </div>
  );
};