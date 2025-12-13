export interface LogEntry {
    id: string;
    time: string;
    message: string;
    type: 'detection' | 'info';
}

export interface Metrics {
    totalParticles: number;
    microplasticsCount: number;
    volumeAnalyzed: number;
}

export interface ChartData {
    particleData: number[];
    confirmationData: number[];
}

export type ParticleType = 'plastic' | 'debris';

export interface HardwareRef {
    injectParticle: (type: ParticleType) => void;
    resize: () => void;
}

export interface DataFeedRef {
    updateCharts: (resistance: number, confidence: number) => void;
}

export const CONFIG = {
    CHART_POINTS: 100,
    BASE_RESISTANCE: 1200, // kΩ
    LIGHT_RESISTANCE: 50,  // kΩ
    WHO_GUIDELINE_PPL: 150,
    SCENARIOS: {
        'Tap Water': { plasticProb: 0.15, eventRate: 0.02 }, 
        'River Water': { plasticProb: 0.45, eventRate: 0.05 },
        'Ocean Water': { plasticProb: 0.55, eventRate: 0.08 },
        'Lake Water': { plasticProb: 0.35, eventRate: 0.04 }
    },
    PLASTIC_TYPES: ['PET', 'HDPE', 'PVC', 'LDPE', 'PP', 'PS']
};
