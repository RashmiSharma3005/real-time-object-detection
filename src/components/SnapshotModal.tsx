import React from 'react';
import { X, Download, Camera } from 'lucide-react';

interface SnapshotModalProps {
  snapshotUrl: string | null;
  onClose: () => void;
}

export const SnapshotModal: React.FC<SnapshotModalProps> = ({ snapshotUrl, onClose }) => {
  if (!snapshotUrl) return null;

  const downloadImage = () => {
    const a = document.createElement('a');
    a.href = snapshotUrl;
    a.download = `vision-ai-detection-${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-zinc-100">Snapshot Captured</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 bg-zinc-950 flex items-center justify-center">
          <img
            src={snapshotUrl}
            alt="AI Detection Snapshot"
            className="max-h-[65vh] w-auto object-contain rounded-lg border border-zinc-800"
          />
        </div>

        <div className="p-4 border-t border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-400">
            Rendered with bounding box overlays & confidence scores
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Close
            </button>
            <button
              onClick={downloadImage}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Snapshot</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
