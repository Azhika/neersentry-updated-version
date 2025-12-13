import React, { useState } from 'react';
import { ParticleType } from '../types';

interface ControlsProps {
    isScanning: boolean;
    onStart: () => void;
    onStop: () => void;
    onInject: (type: ParticleType) => void;
}

const Controls: React.FC<ControlsProps> = ({ isScanning, onStart, onStop, onInject }) => {
    const [manualType, setManualType] = useState<ParticleType>('debris');

    const toggleType = () => {
        setManualType(prev => prev === 'debris' ? 'plastic' : 'debris');
    };

    return (
        <div className="glass-panel p-6 rounded-2xl border-t-4 border-sky-500">
            <h2 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
                Controls
            </h2>
            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={onStart}
                    disabled={isScanning}
                    className={`w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 shadow-lg shadow-sky-900/20 ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    Start Scan
                </button>
                <button
                    onClick={onStop}
                    disabled={!isScanning}
                    className={`w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-all ${!isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    Stop
                </button>
            </div>

            {/* Test Injection */}
            <div className="mt-6 pt-4 border-t border-slate-700/50">
                <h3 className="text-sm font-semibold mb-3 text-slate-400 uppercase tracking-wider">Manual Injection</h3>
                <div className="flex items-center justify-between mb-4 bg-slate-800/50 p-2 rounded-lg">
                    <span className="text-sm text-slate-300">Particle Type</span>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500">Debris</span>
                        <label className="flex items-center cursor-pointer">
                            <div className="relative">
                                <input type="checkbox" className="sr-only" checked={manualType === 'plastic'} onChange={toggleType} />
                                <div className="block bg-slate-700 w-10 h-6 rounded-full border border-slate-600"></div>
                                <div className="dot absolute left-1 top-1 bg-slate-400 w-4 h-4 rounded-full transition"></div>
                            </div>
                        </label>
                        <span className="text-xs text-pink-400 font-bold">Plastic</span>
                    </div>
                </div>
                <button
                    onClick={() => onInject(manualType)}
                    className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-all"
                >
                    Inject Single Particle
                </button>
            </div>
        </div>
    );
};

export default Controls;