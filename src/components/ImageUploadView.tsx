import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { DetectedObject } from '../types';
import { drawDetections } from '../utils/canvasDrawer';
import { detectObjects, loadCocoSsdModel } from '../utils/tfModel';

interface ImageUploadViewProps {
  confidenceThreshold: number;
  onDetectionsUpdate: (detections: DetectedObject[], latency: number) => void;
  highlightId: string | null;
}

// Crisp preset workshop sample scenes rendered as canvas/dataUrl for instant testing
const SAMPLE_PRESETS = [
  {
    name: 'Tech Desk',
    desc: 'Laptop, mouse, phone & cup',
    url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Study Setup',
    desc: 'Books, chair & laptop',
    url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Street Cafe',
    desc: 'People, bottles & chairs',
    url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&auto=format&fit=crop&q=80',
  },
];

export const ImageUploadView: React.FC<ImageUploadViewProps> = ({
  confidenceThreshold,
  onDetectionsUpdate,
  highlightId,
}) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastDetectionsRef = useRef<DetectedObject[]>([]);

  const processImage = async (imgElement: HTMLImageElement) => {
    try {
      setIsProcessing(true);
      setErrorMsg(null);

      // Ensure model is loaded
      await loadCocoSsdModel();

      const minScore = confidenceThreshold / 100;
      const { objects, latencyMs } = await detectObjects(imgElement, minScore);
      lastDetectionsRef.current = objects;
      onDetectionsUpdate(objects, latencyMs);

      // Draw onto canvas overlay
      if (canvasRef.current) {
        canvasRef.current.width = imgElement.naturalWidth || imgElement.width;
        canvasRef.current.height = imgElement.naturalHeight || imgElement.height;
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          drawDetections(
            ctx,
            objects,
            canvasRef.current.width,
            canvasRef.current.height,
            canvasRef.current.width,
            canvasRef.current.height,
            {
              showLabels: true,
              showConfidence: true,
              showScanEffect: false,
              highlightId,
            }
          );
        }
      }
    } catch (err: any) {
      console.error('Image detection failed:', err);
      setErrorMsg('Failed to process image. Please try a different image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.match(/^image\/(jpeg|png|webp|jpg)$/)) {
      setErrorMsg('Please upload a valid JPG, PNG, or WEBP image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      setImageSrc(src);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSelectPreset = (url: string) => {
    setImageSrc(url);
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone or Image Canvas */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl flex items-center justify-center">
        {imageSrc ? (
          <div className="relative w-full h-full flex items-center justify-center p-2">
            <img
              ref={imageRef}
              src={imageSrc}
              crossOrigin="anonymous"
              alt="Uploaded for AI detection"
              onLoad={(e) => processImage(e.currentTarget)}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none p-2"
            />

            {/* Change Image Button */}
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 backdrop-blur-md border border-zinc-700 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Change Image</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center text-center p-8 max-w-md cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 group-hover:border-zinc-700 group-hover:bg-zinc-850 flex items-center justify-center text-cyan-400 mb-4 transition-all shadow-inner">
              <Upload className="w-8 h-8 group-hover:scale-105 transition-transform" />
            </div>
            <h3 className="text-lg font-bold text-zinc-100">
              Upload Image for Object Detection
            </h3>
            <p className="text-xs text-zinc-400 mt-1.5 mb-4 leading-relaxed">
              Drag & drop your JPG, PNG, or WEBP file here, or click to browse.
            </p>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 group-hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition-all">
              <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>Browse Files</span>
            </span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp, image/jpg"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
          className="hidden"
        />

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-xs flex flex-col items-center justify-center z-30">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-2" />
            <span className="text-xs font-semibold text-zinc-200">Analyzing image features...</span>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="absolute bottom-4 inset-x-4 bg-rose-950/90 border border-rose-800 text-rose-200 p-2.5 rounded-lg text-xs text-center z-30">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Preset Demo Images */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Or try a quick demo scene:</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => handleSelectPreset(preset.url)}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 transition-all text-left group cursor-pointer"
            >
              <img
                src={preset.url}
                crossOrigin="anonymous"
                alt={preset.name}
                className="w-12 h-12 rounded object-cover border border-zinc-800 shrink-0"
              />
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-zinc-200 group-hover:text-cyan-400 transition-colors">
                  {preset.name}
                </div>
                <div className="text-[11px] text-zinc-500 truncate">{preset.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
