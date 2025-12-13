import React, { useRef, useImperativeHandle, forwardRef, useState } from 'react';
import { DataFeedRef, CONFIG } from '../types';

const DataFeed = forwardRef<DataFeedRef>((props, ref) => {
    const [ldrValue, setLdrValue] = useState(CONFIG.BASE_RESISTANCE);
    const [status, setStatus] = useState<'IDLE' | 'DETECTING'>('IDLE');
    
    // Use refs for the chart paths to update them without re-rendering the component tree
    const particlePathRef = useRef<SVGPolylineElement>(null);
    const confirmationPathRef = useRef<SVGPolylineElement>(null);

    // Data arrays
    const particleDataRef = useRef<number[]>(Array(CONFIG.CHART_POINTS).fill(CONFIG.BASE_RESISTANCE));
    const confirmationDataRef = useRef<number[]>(Array(CONFIG.CHART_POINTS).fill(5));

    useImperativeHandle(ref, () => ({
        updateCharts: (resistance: number, confidence: number) => {
            // Update Text Readout periodically to avoid too much thrashing
            // or just let React handle this single value update
            if (Math.random() > 0.9) {
                setLdrValue(resistance);
                setStatus(confidence > 50 ? 'DETECTING' : 'IDLE');
            }

            // Update Arrays
            const pData = particleDataRef.current;
            pData.shift();
            pData.push(resistance);

            const cData = confirmationDataRef.current;
            cData.shift();
            cData.push(confidence);

            // Draw
            drawChart(particlePathRef.current, pData, 100); // 100 is arbitrary max scale factor normalization
            drawChart(confirmationPathRef.current, cData, 100);
        }
    }));

    const drawChart = (polyline: SVGPolylineElement | null, data: number[], _maxVal: number) => {
        if (!polyline) return;
        // Simple SVG mapping
        // We assume 100% width and height. SVG preserveAspectRatio="none" handles stretch.
        // We map data values to 0-100 coordinate space roughly
        const points = data.map((v, i) => {
            const x = (i / (data.length - 1)) * 100; // X percentage
            // Normalize Y. Max expected ~1300 for LDR, ~100 for conf. 
            // We just scale it to look "alive"
            let normV = v;
            if (v > 1000) normV = (v - 1100) / 200; // specific zoom for LDR
            else normV = v / 100; // 0-100 for confidence
            
            // Clamp
            normV = Math.max(0, Math.min(1, normV));
            const y = 100 - (normV * 100);
            return `${x},${y}`;
        }).join(' ');
        
        polyline.setAttribute('points', points);
    };

    return (
        <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">Signal Analysis</h2>
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${status === 'DETECTING' ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
                    <span className={`text-xs font-mono ${status === 'DETECTING' ? 'text-green-400' : 'text-slate-400'}`}>
                        {status}
                    </span>
                </div>
            </div>
            
            <div className="flex justify-between items-center mb-2 px-1">
                 <span className="text-xs font-mono text-slate-400">LDR: <span className="text-white font-bold">{Math.round(ldrValue)}kΩ</span></span>
            </div>

            <div className="space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <h3 className="text-xs font-medium text-sky-400 uppercase">LDR Resistance</h3>
                    </div>
                    <div className="w-full h-24 bg-slate-900/80 rounded-lg p-2 border border-slate-700 relative overflow-hidden">
                        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                            <polyline ref={particlePathRef} fill="none" stroke="#38bdf8" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                        </svg>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <h3 className="text-xs font-medium text-green-400 uppercase">Detection Confidence</h3>
                    </div>
                    <div className="w-full h-24 bg-slate-900/80 rounded-lg p-2 border border-slate-700 relative overflow-hidden">
                        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                            <polyline ref={confirmationPathRef} fill="none" stroke="#4ade80" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default DataFeed;