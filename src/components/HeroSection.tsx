import React from 'react';
import { Camera, Image as ImageIcon, Sparkles, Shield, Zap } from 'lucide-react';
import { TabMode } from '../types';

interface HeroSectionProps {
  activeTab: TabMode;
  onSelectTab: (tab: TabMode) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ activeTab, onSelectTab }) => {
  return (
    <div className="pt-6 pb-4">
      <div className="max-w-4xl mx-auto text-center px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Interactive Computer Vision Demo</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100 sm:leading-tight">
          Point your camera at everyday objects and watch AI recognize them instantly.
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-y-1 gap-x-4 mt-2 text-xs sm:text-sm text-zinc-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            100% browser-based
          </span>
          <span className="text-zinc-700">•</span>
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            No images uploaded
          </span>
          <span className="text-zinc-700">•</span>
          <span className="flex items-center gap-1.5 text-cyan-400">
            Real-time AI
          </span>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex p-1 bg-zinc-900/90 border border-zinc-800 rounded-xl shadow-inner">
            <button
              id="tab-live-camera"
              onClick={() => onSelectTab('camera')}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'camera'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs border border-zinc-700/50'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>Live Camera</span>
            </button>

            <button
              id="tab-upload-image"
              onClick={() => onSelectTab('upload')}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'upload'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs border border-zinc-700/50'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-cyan-400" />
              <span>Upload Image</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
