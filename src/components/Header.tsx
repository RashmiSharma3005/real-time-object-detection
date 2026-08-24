import React from 'react';
import { Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { DetectionStatus } from '../types';

interface HeaderProps {
  status: DetectionStatus;
  modelReady: boolean;
}

export const Header: React.FC<HeaderProps> = ({ status, modelReady }) => {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-zinc-100 font-display">
                VisionAI
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                AI Model: COCO-SSD
              </span>
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">
              Real-Time Object Detection in Your Browser
            </p>
          </div>
        </div>

        {/* Right: Engine Badges */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-900/90 border border-zinc-800 text-zinc-300">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline text-zinc-400">Powered by</span>
            <span className="font-semibold text-zinc-200">TensorFlow.js</span>
          </div>

          <div className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-900/90 border border-zinc-800 text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Client-Side</span>
          </div>
        </div>
      </div>
    </header>
  );
};
