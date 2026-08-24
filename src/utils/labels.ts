// Color palette for distinguishable bounding boxes in Clean Minimalism theme
export const CLASS_COLORS: Record<string, { stroke: string; fill: string; text: string; bgClass: string; borderClass: string; textClass: string }> = {
  person: { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.15)', text: '#ffffff', bgClass: 'bg-emerald-500/15', borderClass: 'border-emerald-500/40', textClass: 'text-emerald-400' },
  'cell phone': { stroke: '#06b6d4', fill: 'rgba(6, 182, 212, 0.15)', text: '#ffffff', bgClass: 'bg-cyan-500/15', borderClass: 'border-cyan-500/40', textClass: 'text-cyan-400' },
  laptop: { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.15)', text: '#ffffff', bgClass: 'bg-violet-500/15', borderClass: 'border-violet-500/40', textClass: 'text-violet-400' },
  bottle: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.15)', text: '#ffffff', bgClass: 'bg-amber-500/15', borderClass: 'border-amber-500/40', textClass: 'text-amber-400' },
  cup: { stroke: '#ec4899', fill: 'rgba(236, 72, 153, 0.15)', text: '#ffffff', bgClass: 'bg-pink-500/15', borderClass: 'border-pink-500/40', textClass: 'text-pink-400' },
  book: { stroke: '#3b82f6', fill: 'rgba(59, 130, 246, 0.15)', text: '#ffffff', bgClass: 'bg-blue-500/15', borderClass: 'border-blue-500/40', textClass: 'text-blue-400' },
  chair: { stroke: '#14b8a6', fill: 'rgba(20, 184, 166, 0.15)', text: '#ffffff', bgClass: 'bg-teal-500/15', borderClass: 'border-teal-500/40', textClass: 'text-teal-400' },
  backpack: { stroke: '#f97316', fill: 'rgba(249, 115, 22, 0.15)', text: '#ffffff', bgClass: 'bg-orange-500/15', borderClass: 'border-orange-500/40', textClass: 'text-orange-400' },
  keyboard: { stroke: '#6366f1', fill: 'rgba(99, 102, 241, 0.15)', text: '#ffffff', bgClass: 'bg-indigo-500/15', borderClass: 'border-indigo-500/40', textClass: 'text-indigo-400' },
  mouse: { stroke: '#84cc16', fill: 'rgba(132, 204, 22, 0.15)', text: '#ffffff', bgClass: 'bg-lime-500/15', borderClass: 'border-lime-500/40', textClass: 'text-lime-400' },
};

const DEFAULT_COLOR = {
  stroke: '#a1a1aa',
  fill: 'rgba(161, 161, 170, 0.12)',
  text: '#ffffff',
  bgClass: 'bg-zinc-700/20',
  borderClass: 'border-zinc-600/40',
  textClass: 'text-zinc-300',
};

const FALLBACK_PALETTE = [
  { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.15)', text: '#ffffff', bgClass: 'bg-emerald-500/15', borderClass: 'border-emerald-500/40', textClass: 'text-emerald-400' },
  { stroke: '#06b6d4', fill: 'rgba(6, 182, 212, 0.15)', text: '#ffffff', bgClass: 'bg-cyan-500/15', borderClass: 'border-cyan-500/40', textClass: 'text-cyan-400' },
  { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.15)', text: '#ffffff', bgClass: 'bg-violet-500/15', borderClass: 'border-violet-500/40', textClass: 'text-violet-400' },
  { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.15)', text: '#ffffff', bgClass: 'bg-amber-500/15', borderClass: 'border-amber-500/40', textClass: 'text-amber-400' },
  { stroke: '#ec4899', fill: 'rgba(236, 72, 153, 0.15)', text: '#ffffff', bgClass: 'bg-pink-500/15', borderClass: 'border-pink-500/40', textClass: 'text-pink-400' },
  { stroke: '#3b82f6', fill: 'rgba(59, 130, 246, 0.15)', text: '#ffffff', bgClass: 'bg-blue-500/15', borderClass: 'border-blue-500/40', textClass: 'text-blue-400' },
  { stroke: '#f97316', fill: 'rgba(249, 115, 22, 0.15)', text: '#ffffff', bgClass: 'bg-orange-500/15', borderClass: 'border-orange-500/40', textClass: 'text-orange-400' },
];

export function formatLabel(rawClass: string): string {
  const normalized = rawClass.toLowerCase().trim();
  if (normalized === 'cell phone') return 'Mobile Phone';
  // Capitalize each word nicely
  return normalized
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getColorForClass(className: string, index = 0) {
  const key = className.toLowerCase().trim();
  if (CLASS_COLORS[key]) {
    return CLASS_COLORS[key];
  }
  return FALLBACK_PALETTE[index % FALLBACK_PALETTE.length] || DEFAULT_COLOR;
}

export const WORKSHOP_TARGETS = [
  { id: 'person', label: 'person', displayName: 'Person', iconName: 'User' },
  { id: 'cell phone', label: 'cell phone', displayName: 'Mobile Phone', iconName: 'Smartphone' },
  { id: 'laptop', label: 'laptop', displayName: 'Laptop', iconName: 'Laptop' },
  { id: 'bottle', label: 'bottle', displayName: 'Bottle', iconName: 'Wine' },
  { id: 'cup', label: 'cup', displayName: 'Cup', iconName: 'Coffee' },
  { id: 'book', label: 'book', displayName: 'Book', iconName: 'BookOpen' },
  { id: 'chair', label: 'chair', displayName: 'Chair', iconName: 'Armchair' },
  { id: 'backpack', label: 'backpack', displayName: 'Backpack', iconName: 'Briefcase' },
  { id: 'keyboard', label: 'keyboard', displayName: 'Keyboard', iconName: 'Keyboard' },
  { id: 'mouse', label: 'mouse', displayName: 'Mouse', iconName: 'Mouse' },
];
