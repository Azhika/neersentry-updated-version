import React from 'react';
import { LogEntry } from '../types';

interface EventLogProps {
    logs: LogEntry[];
}

const EventLog: React.FC<EventLogProps> = ({ logs }) => {
    return (
        <div className="glass-panel p-4 rounded-2xl h-48 flex flex-col">
            <h2 className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">System Log</h2>
            <div className="flex-1 overflow-y-auto pr-2 space-y-1 text-xs font-mono custom-scrollbar">
                {logs.map((log) => (
                    <div key={log.id} className={log.type === 'detection' ? 'text-pink-400' : 'text-slate-400'}>
                        <span className="opacity-50">[{log.time}]</span> {log.message}
                    </div>
                ))}
                {logs.length === 0 && <div className="text-slate-600 italic">System ready...</div>}
            </div>
        </div>
    );
};

export default EventLog;