/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { HeartIcon, FaceSmileIcon, UserGroupIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface HomeMenuProps {
  onSelectOption: (option: 'sentiment' | 'emotion' | 'ner') => void;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({ onSelectOption }) => {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 pt-10">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
          Text Insights AI
        </h1>
        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto">
          Unlock the hidden meaning behind your text using advanced Gemini models. 
          Select an analyzer tool below to get started.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sentiment Card */}
        <button
          onClick={() => onSelectOption('sentiment')}
          className="group relative p-8 bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/50 rounded-2xl transition-all duration-300 text-left hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <HeartIcon className="w-24 h-24 text-blue-500 transform rotate-12" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6 group-hover:bg-blue-500/20">
              <HeartIcon className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-100 mb-2 group-hover:text-blue-400 transition-colors">Sentiment Analyzer</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Determine the emotional tone of your text. Detect positive, negative, or neutral sentiment patterns instantly.
            </p>
          </div>
        </button>

        {/* Emotion Card */}
        <button
          onClick={() => onSelectOption('emotion')}
          className="group relative p-8 bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800 hover:border-purple-500/50 rounded-2xl transition-all duration-300 text-left hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-900/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <FaceSmileIcon className="w-24 h-24 text-purple-500 transform -rotate-12" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-6 group-hover:bg-purple-500/20">
              <FaceSmileIcon className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-100 mb-2 group-hover:text-purple-400 transition-colors">Emotion Analysis</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Go beyond simple sentiment. Identify granular emotions like Joy, Anger, Fear, Sadness, Surprise, and Disgust.
            </p>
          </div>
        </button>

        {/* NER Card */}
        <button
          onClick={() => onSelectOption('ner')}
          className="group relative p-8 bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl transition-all duration-300 text-left hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/20"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <UserGroupIcon className="w-24 h-24 text-emerald-500 transform rotate-6" />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20">
              <ChartBarIcon className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-100 mb-2 group-hover:text-emerald-400 transition-colors">Named Entity Recognition</h3>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Identify and classify key information like names, organizations, locations, and more within your text.
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};