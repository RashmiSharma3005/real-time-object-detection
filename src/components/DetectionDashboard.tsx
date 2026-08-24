import React from 'react';
import {
  Activity,
  Layers,
  Sparkles,
  Zap,
  Tag,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
} from 'lucide-react';
import { DetectedObject, DetectionStatus } from '../types';
import { getColorForClass } from '../utils/labels';

interface DetectionDashboardProps {
  status: DetectionStatus;
  fps: number;
  latencyMs: number;
  detections: DetectedObject[];
  onHoverObject: (id: string | null) => void;
}

interface GroupedClassInfo {
  count: number;
  maxScore: number;
  displayName: string;
  color: string;
}

export const DetectionDashboard: React.FC<DetectionDashboardProps> = ({
  status,
  fps,
  latencyMs,
  detections,
  onHoverObject,
}) => {
  // Compute grouped classes (e.g. "Person × 3")
  const groupedCounts = React.useMemo<Record<string, GroupedClassInfo>>(() => {
    const counts: Record<string, GroupedClassInfo> = {};
    detections.forEach((d, idx) => {
      if (!counts[d.class]) {
        const colorInfo = getColorForClass(d.class, idx);
        counts[d.class] = {
          count: 1,
          maxScore: d.score,
          displayName: d.displayName,
          color: colorInfo.stroke,
        };
      } else {
        counts[d.class].count += 1;
        if (d.score > counts[d.class].maxScore) {
          counts[d.class].maxScore = d.score;
        }
      }
    });
    return counts;
  }, [detections]);

  // Status mapping
  const getStatusDisplay = () => {
    switch (status) {
      case 'loading_model':
        return {
          text: 'Loading AI Model...',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10 border-amber-500/30',
        };
      case 'model_ready':
        return {
          text: 'Model Ready',
          color: 'text-cyan-400',
          bg: 'bg-cyan-500/10 border-cyan-500/30',
        };
      case 'camera_active':
        return {
          text: 'Camera Active',
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10 border-emerald-500/30',
        };
      case 'detection_paused':
        return {
          text: 'Detection Paused',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10 border-amber-500/30',
        };
      case 'permission_required':
        return {
          text: 'Camera Permission Required',
          color: 'text-blue-400',
          bg: 'bg-blue-500/10 border-blue-500/30',
        };
      case 'permission_denied':
        return {
          text: 'Permission Denied',
          color: 'text-rose-400',
          bg: 'bg-rose-500/10 border-rose-500/30',
        };
      case 'error':
        return {
          text: 'System Error',
          color: 'text-rose-400',
          bg: 'bg-rose-500/10 border-rose-500/30',
        };
      case 'idle':
      default:
        return {
          text: 'Model Standby',
          color: 'text-zinc-400',
          bg: 'bg-zinc-800/80 border-zinc-700/50',
        };
    }
  };

  const statusBadge = getStatusDisplay();

  return (
    <div className="space-y-4">
      {/* 1. Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Total Objects Detected */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Objects Detected</span>
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-100">
              {detections.length}
            </span>
            <span className="text-xs text-zinc-500">visible</span>
          </div>
        </div>

        {/* Live FPS */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Inference Rate</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-100">
              {fps}
            </span>
            <span className="text-xs text-zinc-500">FPS</span>
          </div>
        </div>

        {/* Latency ms */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 col-span-2 sm:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Latency</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-100">
              {latencyMs}
            </span>
            <span className="text-xs text-zinc-500">ms</span>
          </div>
        </div>
      </div>

      {/* 2. Detection Status Bar */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between">
        <div className="text-xs text-zinc-400 font-medium">Detection Status</div>
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge.bg} ${statusBadge.color}`}
        >
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span>{statusBadge.text}</span>
        </div>
      </div>

      {/* 3. Grouped Summary (e.g., Person × 3) */}
      {Object.keys(groupedCounts).length > 0 && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
            <span>Class Summary</span>
            <span className="text-zinc-500 font-normal">{Object.keys(groupedCounts).length} distinct categories</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(groupedCounts) as [string, GroupedClassInfo][]).map(([key, info]) => (
              <span
                key={key}
                style={{ borderColor: `${info.color}40` }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-950/80 border text-xs font-semibold text-zinc-200 shadow-xs"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: info.color }}
                />
                <span>
                  {info.displayName}{' '}
                  <span className="font-mono text-emerald-400 font-bold">
                    × {info.count}
                  </span>
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  (max {info.maxScore}%)
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4. Individual Detected Object Cards */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Detected Objects ({detections.length})</span>
          </div>
          {detections.length > 0 && (
            <span className="text-[11px] text-zinc-500">Hover card to highlight in HUD</span>
          )}
        </div>

        {detections.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 text-xs">
            <Eye className="w-7 h-7 mx-auto mb-2 opacity-40" />
            <span>No objects detected above threshold</span>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {detections.map((item, index) => {
              const colorInfo = getColorForClass(item.class, index);
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => onHoverObject(item.id)}
                  onMouseLeave={() => onHoverObject(null)}
                  className="p-3 rounded-lg bg-zinc-950/80 hover:bg-zinc-850/90 border border-zinc-800/80 hover:border-zinc-700 transition-all flex items-center justify-between group cursor-default"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-8 rounded-xs"
                      style={{ backgroundColor: colorInfo.stroke }}
                    />
                    <div>
                      <div className="text-xs font-bold text-zinc-200 group-hover:text-white transition-colors">
                        {item.displayName}
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono">
                        bbox: [{Math.round(item.bbox[0])}, {Math.round(item.bbox[1])}, {Math.round(item.bbox[2])}×{Math.round(item.bbox[3])}]
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold font-mono text-emerald-400">
                      {item.score}% confidence
                    </div>
                    <div className="w-20 h-1.5 bg-zinc-800 rounded-full mt-1.5 overflow-hidden ml-auto">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${item.score}%`,
                          backgroundColor: colorInfo.stroke,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
