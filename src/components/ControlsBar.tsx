import React from 'react';
import {
  Play,
  Square,
  Pause,
  RotateCcw,
  Sliders,
  Camera,
  RefreshCw,
  Lock,
  Scan,
} from 'lucide-react';
import { DetectionStatus } from '../types';

interface ControlsBarProps {
  status: DetectionStatus;
  isStreaming: boolean;
  isPaused: boolean;
  confidenceThreshold: number;
  hasMultipleCameras: boolean;
  showScanEffect: boolean;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onTogglePause: () => void;
  onSwitchCamera: () => void;
  onClearResults: () => void;
  onThresholdChange: (value: number) => void;
  onToggleScanEffect: () => void;
  isLoading: boolean;
}

export const ControlsBar: React.FC<ControlsBarProps> = ({
  status,
  isStreaming,
  isPaused,
  confidenceThreshold,
  hasMultipleCameras,
  showScanEffect,
  onStartCamera,
  onStopCamera,
  onTogglePause,
  onSwitchCamera,
  onClearResults,
  onThresholdChange,
  onToggleScanEffect,
  isLoading,
}) => {
  return (
    <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-4">
      {/* Primary Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Camera stream controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!isStreaming ? (
            <button
              id="btn-start-camera"
              onClick={onStartCamera}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{isLoading ? 'Starting Camera...' : 'Start Camera'}</span>
            </button>
          ) : (
            <>
              <button
                id="btn-stop-camera"
                onClick={onStopCamera}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-800/60 border border-zinc-700 text-zinc-200 text-sm font-medium transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop Camera</span>
              </button>

              <button
                id="btn-pause-resume"
                onClick={onTogglePause}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                  isPaused
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-750'
                }`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume Detection' : 'Pause Detection'}</span>
              </button>

              {hasMultipleCameras && (
                <button
                  id="btn-switch-camera"
                  onClick={onSwitchCamera}
                  title="Switch Camera (Front/Rear)"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-300 text-sm font-medium transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Flip Cam</span>
                </button>
              )}
            </>
          )}

          <button
            id="btn-clear-results"
            onClick={onClearResults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-sm font-medium transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            id="btn-toggle-scanline"
            onClick={onToggleScanEffect}
            title="Toggle Laser Scanline Overlay"
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
              showScanEffect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-300'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Scanner</span>
          </button>
        </div>

        {/* Right: Confidence Threshold Slider */}
        <div className="flex items-center gap-3 bg-zinc-950/80 px-3.5 py-2 rounded-lg border border-zinc-800/80 w-full sm:w-auto">
          <Sliders className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="flex flex-col flex-1 sm:w-44">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
              <span>Min Confidence</span>
              <span className="font-mono font-bold text-emerald-400">{confidenceThreshold}%</span>
            </div>
            <input
              id="slider-confidence-threshold"
              type="range"
              min="30"
              max="90"
              step="5"
              value={confidenceThreshold}
              onChange={(e) => onThresholdChange(Number(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Privacy First Badge */}
      <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800/60">
        <div className="flex items-center gap-1.5 text-zinc-400">
          <Lock className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold text-zinc-300">Privacy First:</span>
          <span>Your camera frames are processed locally in your browser and are not uploaded to a server.</span>
        </div>
      </div>
    </div>
  );
};
