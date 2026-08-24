import React from 'react';
import {
  CheckCircle2,
  Circle,
  User,
  Smartphone,
  Laptop,
  Wine,
  Coffee,
  BookOpen,
  Armchair,
  Briefcase,
  Keyboard,
  Mouse,
  Trophy,
} from 'lucide-react';
import { DetectedObject } from '../types';
import { WORKSHOP_TARGETS } from '../utils/labels';

interface WorkshopChecklistProps {
  detections: DetectedObject[];
}

const ICON_MAP: Record<string, React.ReactNode> = {
  User: <User className="w-3.5 h-3.5" />,
  Smartphone: <Smartphone className="w-3.5 h-3.5" />,
  Laptop: <Laptop className="w-3.5 h-3.5" />,
  Wine: <Wine className="w-3.5 h-3.5" />,
  Coffee: <Coffee className="w-3.5 h-3.5" />,
  BookOpen: <BookOpen className="w-3.5 h-3.5" />,
  Armchair: <Armchair className="w-3.5 h-3.5" />,
  Briefcase: <Briefcase className="w-3.5 h-3.5" />,
  Keyboard: <Keyboard className="w-3.5 h-3.5" />,
  Mouse: <Mouse className="w-3.5 h-3.5" />,
};

export const WorkshopChecklist: React.FC<WorkshopChecklistProps> = ({ detections }) => {
  // Determine which classes are actively detected
  const activeClassSet = React.useMemo(() => {
    return new Set(detections.map((d) => d.class.toLowerCase().trim()));
  }, [detections]);

  // Count active hits
  const detectedTargetsCount = WORKSHOP_TARGETS.filter((target) =>
    activeClassSet.has(target.label.toLowerCase())
  ).length;

  return (
    <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
            Workshop Demo Targets
          </h3>
        </div>
        <div className="text-xs font-mono font-semibold text-zinc-400">
          <span className="text-emerald-400 font-bold">{detectedTargetsCount}</span> /{' '}
          {WORKSHOP_TARGETS.length} found
        </div>
      </div>

      <p className="text-xs text-zinc-400 mb-3">
        Common everyday items supported by COCO-SSD for live workshop tests:
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {WORKSHOP_TARGETS.map((target) => {
          const isDetected = activeClassSet.has(target.label.toLowerCase());
          return (
            <div
              key={target.id}
              className={`p-2 rounded-lg border transition-all flex items-center justify-between ${
                isDetected
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-xs'
                  : 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
              }`}
            >
              <div className="flex items-center gap-1.5 overflow-hidden">
                <span className={isDetected ? 'text-emerald-400' : 'text-zinc-500'}>
                  {ICON_MAP[target.iconName] || <Circle className="w-3.5 h-3.5" />}
                </span>
                <span className="text-xs font-semibold truncate">{target.displayName}</span>
              </div>
              {isDetected ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-800 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
