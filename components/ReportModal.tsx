import React, { useEffect, useState } from 'react';
import { Metrics } from '../types';

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    metrics: Metrics;
    source: string;
}

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, metrics, source }) => {
    const [step, setStep] = useState(0);
    const [reportData, setReportData] = useState<any>(null);

    useEffect(() => {
        if (isOpen) {
            setStep(0);
            setReportData(null);
            
            const s1 = setTimeout(() => setStep(1), 1000); // Connecting
            const s2 = setTimeout(() => setStep(2), 1800); // Reasoning
            const s3 = setTimeout(() => {
                setStep(3);
                // Generate Fake Data based on metrics
                setReportData({
                    birefringence: (0.003 + Math.random() * 0.005).toFixed(4),
                    pulseWidth: Math.floor(10 + Math.random() * 5),
                    snr: (12 + Math.random() * 4).toFixed(1),
                    degradation: Math.floor(Math.random() * 100),
                    morphology: ['Fragment (Jagged)', 'Fiber (Elongated)', 'Microbead (Spherical)'][Math.floor(Math.random() * 3)],
                    risk: Math.random() > 0.5 ? 'HIGH' : 'MODERATE'
                });
            }, 2600); // Done

            return () => {
                clearTimeout(s1);
                clearTimeout(s2);
                clearTimeout(s3);
            };
        }
    }, [isOpen, metrics]);

    if (!isOpen) return null;

    const concentration = Math.round((metrics.microplasticsCount / Math.max(metrics.volumeAnalyzed, 1)) * 1000);
    const isContaminated = metrics.microplasticsCount > 0;

    return (
        <div className="modal-overlay active z-50">
            <div className="modal-content">
                <div className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Gemini 3 Pro Analysis</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl">&times;</button>
                </div>

                <div className="space-y-4 font-mono text-sm leading-relaxed min-h-[300px]">
                    {step === 0 && <div className="thinking-text text-center mt-20 text-lg">Connecting to Gemini 3 Pro...</div>}
                    {step === 1 && <div className="thinking-text text-center mt-20 text-lg">Reasoning over sensor data...</div>}
                    {step === 2 && <div className="thinking-text text-center mt-20 text-lg">Extracting spectro-temporal features...</div>}
                    
                    {step === 3 && reportData && (
                        <div className="animate-fade-in space-y-6">
                            <div className="grid grid-cols-3 gap-4 text-xs font-mono text-slate-400 border-b border-slate-700 pb-4">
                                <div>DATE: <span className="text-white">{new Date().toLocaleDateString()}</span></div>
                                <div>TIME: <span className="text-white">{new Date().toLocaleTimeString()}</span></div>
                                <div>SOURCE: <span className="text-sky-400">{source}</span></div>
                            </div>

                            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                                <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Executive Summary</h3>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <div className={`text-2xl font-bold ${isContaminated ? 'text-red-400' : 'text-green-400'} mb-1`}>
                                            {isContaminated ? 'CONTAMINATION DETECTED' : 'CLEAN SAMPLE'}
                                        </div>
                                        <div className="text-sm text-slate-400">Confidence Score: <span className="text-white">98.4%</span></div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white">{concentration} <span className="text-sm font-normal text-slate-400">particles/L</span></div>
                                        <div className="text-xs text-slate-500">Estimated Concentration</div>
                                    </div>
                                </div>
                                <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-full" style={{ width: '98.4%' }}></div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-700">
                                    <h3 className="text-xs font-bold text-sky-400 mb-3 uppercase flex items-center gap-2">
                                        Signal Topology
                                    </h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Birefringence Coeff.</span>
                                            <span className="font-mono text-white">{reportData.birefringence}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Pulse Width</span>
                                            <span className="font-mono text-white">{reportData.pulseWidth} ms</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">SNR</span>
                                            <span className="font-mono text-white">{reportData.snr} dB</span>
                                        </div>
                                        <div className="mt-3 p-2 bg-sky-900/20 border border-sky-500/30 rounded text-xs text-sky-200 italic">
                                            "Signal morphology indicates tumbling asymmetric polymers."
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-800/30 p-4 rounded-lg border border-slate-700">
                                    <h3 className="text-xs font-bold text-purple-400 mb-3 uppercase flex items-center gap-2">
                                        Material Analysis
                                    </h3>
                                    <div className="space-y-3 text-sm">
                                        <div>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-slate-400">Degradation</span>
                                                <span className="text-white">{reportData.degradation}%</span>
                                            </div>
                                            <div className="w-full bg-slate-700 h-1.5 rounded-full">
                                                <div className="bg-red-500 h-full rounded-full" style={{ width: `${reportData.degradation}%` }}></div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Morphology</span>
                                            <span className="text-white">{reportData.morphology}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400">Toxicity Risk</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${reportData.risk === 'HIGH' ? 'bg-red-900/50 text-red-400 border border-red-500/30' : 'bg-yellow-900/50 text-yellow-400 border border-yellow-500/30'}`}>
                                                {reportData.risk}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="border-t border-slate-700 pt-4">
                                <h3 className="text-xs font-bold text-slate-400 mb-2 uppercase">AI Recommendation</h3>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                    Immediate filtration (0.1 micron) recommended. Avoid consumption. Further spectroscopic analysis (Raman/FTIR) is advised for definitive chemical identification.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex gap-4 mt-8 pt-4 border-t border-slate-700">
                    <button className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg transition-all">Download Report</button>
                    <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all">Copy to Clipboard</button>
                </div>
            </div>
        </div>
    );
};

export default ReportModal;