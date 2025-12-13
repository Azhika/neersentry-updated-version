import React, { useState, useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import MetricsPanel from './components/MetricsPanel';
import HardwareScene from './components/HardwareScene';
import DataFeed from './components/DataFeed';
import EventLog from './components/EventLog';
import ReportModal from './components/ReportModal';
import { LogEntry, Metrics, ParticleType, HardwareRef, DataFeedRef, CONFIG } from './types';

const App: React.FC = () => {
    // State
    const [isScanning, setIsScanning] = useState(false);
    const [metrics, setMetrics] = useState<Metrics>({
        totalParticles: 0,
        microplasticsCount: 0,
        volumeAnalyzed: 0
    });
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    
    // Refs
    const hardwareRef = useRef<HardwareRef>(null);
    const dataFeedRef = useRef<DataFeedRef>(null);

    // Handlers
    const addLog = useCallback((message: string, type: 'detection' | 'info') => {
        setLogs(prev => [{
            id: Math.random().toString(36).substr(2, 9),
            time: new Date().toLocaleTimeString(),
            message,
            type
        }, ...prev].slice(0, 20));
    }, []);

    const handleStart = () => {
        setIsScanning(true);
        addLog('Scan Started', 'info');
    };

    const handleStop = () => {
        setIsScanning(false);
        addLog('Scan Stopped', 'info');
    };

    const handleInject = (type: ParticleType) => {
        hardwareRef.current?.injectParticle(type);
    };

    const handleDetection = (type: ParticleType) => {
        setMetrics(prev => ({
            ...prev,
            totalParticles: prev.totalParticles + 1,
            microplasticsCount: type === 'plastic' ? prev.microplasticsCount + 1 : prev.microplasticsCount
        }));

        if (type === 'plastic') {
            const plasticType = CONFIG.PLASTIC_TYPES[Math.floor(Math.random() * CONFIG.PLASTIC_TYPES.length)];
            addLog(`Microplastic Detected: ${plasticType}`, 'detection');
        } else {
            addLog('Debris Detected (No Polarization)', 'info');
        }
    };

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
        // Defer resize to allow DOM to update
        setTimeout(() => {
            hardwareRef.current?.resize();
        }, 100);
    };

    // Volume Simulation
    useEffect(() => {
        let interval: any;
        if (isScanning) {
            interval = setInterval(() => {
                setMetrics(prev => ({ ...prev, volumeAnalyzed: prev.volumeAnalyzed + 0.1 }));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isScanning]);

    return (
        <div id="main-container" className="min-h-screen p-4 sm:p-6 lg:p-8 relative" style={{ background: 'radial-gradient(circle at top center, #1e293b 0%, #020617 100%)' }}>
            <div className="max-w-7xl mx-auto">
                <Header />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-1 space-y-6">
                        <Controls 
                            isScanning={isScanning} 
                            onStart={handleStart} 
                            onStop={handleStop} 
                            onInject={handleInject} 
                        />
                        <MetricsPanel 
                            metrics={metrics} 
                            onGenerateReport={() => setIsReportOpen(true)} 
                        />
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Hardware View (3D) */}
                        <div 
                            id="hardware-simulation"
                            className={`glass-panel p-1 rounded-2xl border border-slate-700 relative overflow-hidden transition-all duration-500 ease-in-out ${isFullscreen ? 'fullscreen-mode' : 'h-[350px]'}`}
                        >
                            <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur px-3 py-1 rounded border border-white/10">
                                <h2 className="text-xs font-mono text-sky-400">LIVE OPTICAL FEED</h2>
                            </div>
                            <div className="absolute top-4 right-4 z-10 flex gap-2">
                                <button 
                                    onClick={toggleFullscreen}
                                    className="bg-black/50 backdrop-blur px-3 py-1 rounded border border-white/10 hover:bg-white/10 transition-colors text-xs font-mono text-white flex items-center gap-2 cursor-pointer"
                                >
                                    {isFullscreen ? (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            CLOSE
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                                            EXPAND 3D
                                        </>
                                    )}
                                </button>
                            </div>

                            <HardwareScene 
                                ref={hardwareRef} 
                                isScanning={isScanning} 
                                onDetection={handleDetection}
                                dataFeedRef={dataFeedRef}
                                containerClassName={isFullscreen ? 'h-screen w-screen' : ''}
                            />
                        </div>

                        <DataFeed ref={dataFeedRef} />
                        <EventLog logs={logs} />
                    </div>
                </div>

                <footer className="mt-8 text-center text-xs text-slate-600">
                    <p>NeerSentry v3.0 | Powered by Google Gemini 3 Pro | Hackathon Submission</p>
                </footer>
            </div>

            <ReportModal 
                isOpen={isReportOpen} 
                onClose={() => setIsReportOpen(false)} 
                metrics={metrics}
                source="Tap Water"
            />
        </div>
    );
};

export default App;