import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950 mt-12 py-6 text-center text-xs text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-zinc-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Built with Google AI Studio • TensorFlow.js • COCO-SSD</span>
        </div>

        <div className="flex items-center gap-4 text-zinc-400 text-[11px]">
          <span className="flex items-center gap-1">
            <Shield className="w-3 h-3 text-emerald-400" />
            Zero Server Telemetry
          </span>
          <span>•</span>
          <span>WebGL Accelerated</span>
          <span>•</span>
          <span>100% In-Browser Inference</span>
        </div>
      </div>
    </footer>
  );
};
