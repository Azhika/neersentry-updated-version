import React from 'react';
import { Metrics, CONFIG } from '../types';

interface MetricsPanelProps {
    metrics: Metrics;
    onGenerateReport: () => void;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics, onGenerateReport }) => {
    const ppl = metrics.volumeAnalyzed > 0 
        ? (metrics.microplasticsCount / metrics.volumeAnalyzed) * 1000 
        : 0;
    
    // Gauge calculation
    const percentage = Math.min(1, ppl / (CONFIG.WHO_GUIDELINE_PPL * 2));
    const dashOffset = 157 * (1 - percentage);

    return (
        <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-xl font-bold mb-4 text-white">Live Metrics</h2>
            <div className="grid grid-cols-2 gap-4 mb-6 text-center">
                <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-400 uppercase">Analyzed</p>
                    <p className="text-2xl font-bold text-white">{metrics.totalParticles}</p>
                </div>
                <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-400 uppercase">Plastics</p>
                    <p className="text-2xl font-bold text-pink-400">{metrics.microplasticsCount}</p>
                </div>
            </div>

            {/* Concentration Gauge */}
            <div className="relative flex justify-center items-center mb-4">
                <svg className="w-full max-w-[180px]" viewBox="0 0 120 80">
                    <defs>
                        <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="50%" stopColor="#f59e0b" />
                            <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                    </defs>
                    <path d="M 10 65 A 50 50 0 0 1 110 65" stroke="#1e293b" strokeWidth="8" fill="none" strokeLinecap="round" />
                    <path 
                        d="M 10 65 A 50 50 0 0 1 110 65" 
                        stroke="url(#gaugeGradient)" 
                        strokeWidth="8" 
                        fill="none" 
                        strokeLinecap="round"
                        style={{ strokeDasharray: 157, strokeDashoffset: dashOffset, transition: 'stroke-dashoffset 0.5s ease-out' }} 
                    />
                </svg>
                <div className="absolute bottom-0 flex flex-col items-center">
                    <p className="text-2xl font-bold text-white">{Math.round(ppl)}</p>
                    <p className="text-xs text-slate-400">particles/L</p>
                </div>
            </div>

            <button
                onClick={onGenerateReport}
                className="w-full mt-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm2 10a1 1 0 10-2 0v3a1 1 0 102 0v-3zm2-3a1 1 0 011 1v5a1 1 0 11-2 0v-5a1 1 0 011-1zm4 2a1 1 0 10-2 0v3a1 1 0 102 0v-3z" clipRule="evenodd" />
                </svg>
                <span>Gemini Analysis</span>
            </button>
        </div>
    );
};

export default MetricsPanel;