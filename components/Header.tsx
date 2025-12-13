import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="flex flex-wrap justify-between items-center mb-8 gap-4">
            <div>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-1">
                    Neer<span className="text-sky-400">Sentry</span>
                </h1>
                <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gradient-to-r from-blue-500 to-purple-600 text-white uppercase tracking-wider">
                        Vibe Coding Edition
                    </span>
                    <p className="text-sm text-slate-400">Microplastic Detection System</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-mono text-green-400">SYSTEM ONLINE</span>
                </div>
            </div>
        </header>
    );
};

export default Header;