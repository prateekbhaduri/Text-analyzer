/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useRef, useState } from 'react';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ArrowLeftIcon, ChartPieIcon, DocumentTextIcon, ShareIcon } from '@heroicons/react/24/outline';
import { AnalysisResult, AnalysisType } from '../services/gemini';

// Register Chart.js components
Chart.register(...registerables);

interface ResultsDashboardProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  onReset: () => void;
  analysisType: AnalysisType;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ result, isLoading, onReset, analysisType }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart | null>(null);
  const [activeTab, setActiveTab] = useState<'visuals' | 'summary'>('visuals');

  // Chart Rendering Logic
  useEffect(() => {
    if (!result || !canvasRef.current || activeTab !== 'visuals') return;

    // Destroy previous chart
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    let config: ChartConfiguration;

    // Common Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: '#e4e4e7', font: { family: 'Inter', size: 12 } }
            }
        }
    };

    if (result.type === 'sentiment') {
      const data = result.data;
      config = {
        type: 'doughnut',
        data: {
          labels: ['Positive', 'Negative', 'Neutral'],
          datasets: [{
            data: [data.positive, data.negative, data.neutral],
            backgroundColor: ['#4ade80', '#f87171', '#94a3b8'],
            borderColor: '#18181b',
            borderWidth: 2,
            hoverOffset: 10
          }]
        },
        options: {
            ...commonOptions,
            cutout: '60%',
        }
      };
    } else if (result.type === 'emotion') {
      const data = result.data;
      config = {
        type: 'radar',
        data: {
          labels: ['Joy', 'Sadness', 'Anger', 'Fear', 'Surprise', 'Disgust'],
          datasets: [{
            label: 'Emotion Intensity (0-10)',
            data: [data.joy, data.sadness, data.anger, data.fear, data.surprise, data.disgust],
            backgroundColor: 'rgba(168, 85, 247, 0.2)',
            borderColor: '#a855f7',
            pointBackgroundColor: '#a855f7',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: '#a855f7'
          }]
        },
        options: {
            ...commonOptions,
            scales: {
                r: {
                    angleLines: { color: '#3f3f46' },
                    grid: { color: '#3f3f46' },
                    pointLabels: { color: '#e4e4e7', font: { size: 12 } },
                    suggestedMin: 0,
                    suggestedMax: 10
                }
            }
        }
      };
    } else if (result.type === 'ner') {
      const counts = result.data.typeCounts;
      config = {
        type: 'bar',
        data: {
          labels: ['Person', 'Organization', 'Location', 'Other'],
          datasets: [{
            label: 'Entity Count',
            data: [counts.person, counts.organization, counts.location, counts.other],
            backgroundColor: ['#60a5fa', '#34d399', '#f472b6', '#94a3b8'],
            borderRadius: 6,
          }]
        },
        options: {
            ...commonOptions,
            indexAxis: 'y',
            scales: {
                x: {
                    grid: { color: '#3f3f46' },
                    ticks: { color: '#a1a1aa' }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#e4e4e7' }
                }
            }
        }
      };
    } else {
        return; 
    }

    chartInstanceRef.current = new Chart(ctx, config);

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [result, activeTab]);


  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-6"></div>
        <h3 className="text-xl font-bold text-white mb-2">Analyzing Text...</h3>
        <p className="text-zinc-500 max-w-sm">
            Our AI is processing your input to extract {analysisType} insights. This usually takes just a few seconds.
        </p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="w-full max-w-4xl mx-auto animate-in zoom-in-95 duration-500">
      
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6">
          <button 
            onClick={onReset}
            className="flex items-center text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Try another input
          </button>
          
          <div className="bg-zinc-900 rounded-lg p-1 flex space-x-1 border border-zinc-800">
            <button
                onClick={() => setActiveTab('visuals')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center space-x-2 ${activeTab === 'visuals' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                <ChartPieIcon className="w-4 h-4" />
                <span>Visuals</span>
            </button>
            <button
                onClick={() => setActiveTab('summary')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center space-x-2 ${activeTab === 'summary' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                <DocumentTextIcon className="w-4 h-4" />
                <span>Summary</span>
            </button>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Content Area (Chart or Text) */}
        <div className="md:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 min-h-[400px] flex flex-col relative shadow-xl">
             <h3 className="text-lg font-semibold text-zinc-200 mb-6 flex items-center">
                {activeTab === 'visuals' ? 'Graphical Analysis' : 'AI Summary Report'}
             </h3>

             <div className="flex-1 w-full h-full min-h-[300px] flex items-center justify-center relative">
                {activeTab === 'visuals' ? (
                    <canvas ref={canvasRef} className="w-full h-full"></canvas>
                ) : (
                    <div className="prose prose-invert prose-zinc max-w-none">
                        <p className="text-lg leading-relaxed text-zinc-300">
                            {result.summary}
                        </p>
                        
                        {/* Extra data display for NER text mode */}
                        {result.type === 'ner' && (
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                {result.data.entities.slice(0, 6).map((ent: any, idx: number) => (
                                    <div key={idx} className="bg-zinc-800/50 p-3 rounded border border-zinc-700/50 flex justify-between items-center">
                                        <span className="font-medium text-zinc-200">{ent.name}</span>
                                        <span className="text-xs uppercase tracking-wider text-zinc-500">{ent.category}</span>
                                    </div>
                                ))}
                                {result.data.entities.length > 6 && (
                                    <div className="text-xs text-zinc-500 italic col-span-2 text-center pt-2">
                                        + {result.data.entities.length - 6} more entities found
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
             </div>
        </div>

        {/* Side Panel: Key Metrics / Info */}
        <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4">Key Metrics</h4>
                <div className="space-y-4">
                    {result.type === 'sentiment' && (
                        <>
                            <MetricRow label="Positive" value={result.data.positive + '%'} color="text-green-400" />
                            <MetricRow label="Negative" value={result.data.negative + '%'} color="text-red-400" />
                            <MetricRow label="Neutral" value={result.data.neutral + '%'} color="text-zinc-400" />
                        </>
                    )}
                    {result.type === 'emotion' && (
                        <>
                            <MetricRow label="Dominant" value={Object.entries(result.data).reduce((a, b) => (a as any)[1] > (b as any)[1] ? a : b)[0]} color="text-purple-400 capitalize" />
                            <MetricRow label="Intensity" value="High" color="text-zinc-300" />
                        </>
                    )}
                     {result.type === 'ner' && (
                        <>
                            <MetricRow label="Total Entities" value={result.data.entities.length} color="text-blue-400" />
                            <MetricRow label="Categories" value="4" color="text-zinc-400" />
                        </>
                    )}
                </div>
            </div>

            <div className="bg-gradient-to-br from-blue-900/20 to-indigo-900/20 border border-blue-500/20 rounded-xl p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">Tip</h4>
                <p className="text-sm text-blue-200/70 leading-relaxed">
                    {result.type === 'sentiment' && "Sentiment analysis helps gauge customer satisfaction levels quickly."}
                    {result.type === 'emotion' && "Understanding emotion nuances can improve communication strategies."}
                    {result.type === 'ner' && "NER is great for quickly indexing and categorizing large documents."}
                </p>
            </div>
        </div>

      </div>
    </div>
  );
};

const MetricRow = ({ label, value, color }: { label: string, value: string | number, color: string }) => (
    <div className="flex justify-between items-center border-b border-zinc-800/50 pb-2 last:border-0 last:pb-0">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className={`font-mono font-medium ${color}`}>{value}</span>
    </div>
);