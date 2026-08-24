import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Camera,
  AlertCircle,
  Loader2,
  Maximize2,
  Minimize2,
  Camera as SnapshotIcon,
  Eye,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { DetectedObject, DetectionStatus } from '../types';
import { drawDetections } from '../utils/canvasDrawer';
import { detectObjects, loadCocoSsdModel } from '../utils/tfModel';

interface CameraViewProps {
  status: DetectionStatus;
  isStreaming: boolean;
  isPaused: boolean;
  confidenceThreshold: number;
  showScanEffect: boolean;
  facingMode: 'user' | 'environment';
  onStatusChange: (status: DetectionStatus) => void;
  onDetectionsUpdate: (detections: DetectedObject[], latency: number) => void;
  onFpsUpdate: (fps: number) => void;
  onTakeSnapshot: (dataUrl: string) => void;
  onStartStreaming: () => void;
  onStopStreaming: () => void;
  highlightId: string | null;
  errorMessage: string | null;
  onError: (msg: string | null) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  status,
  isStreaming,
  isPaused,
  confidenceThreshold,
  showScanEffect,
  facingMode,
  onStatusChange,
  onDetectionsUpdate,
  onFpsUpdate,
  onTakeSnapshot,
  onStartStreaming,
  onStopStreaming,
  highlightId,
  errorMessage,
  onError,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadingText, setLoadingText] = useState('Preparing real-time object detection...');
  const [scanYPercent, setScanYPercent] = useState(0);

  const isDetectingRef = useRef(false);
  const animationFrameRef = useRef<number | null>(null);
  const lastDetectionsRef = useRef<DetectedObject[]>([]);
  const frameTimesRef = useRef<number[]>([]);

  // Scanline animation loop
  useEffect(() => {
    if (!showScanEffect || !isStreaming || isPaused) return;

    let forward = true;
    let currentY = 0;
    const interval = setInterval(() => {
      if (forward) {
        currentY += 0.015;
        if (currentY >= 1) forward = false;
      } else {
        currentY -= 0.015;
        if (currentY <= 0) forward = true;
      }
      setScanYPercent(currentY);
    }, 25);

    return () => clearInterval(interval);
  }, [showScanEffect, isStreaming, isPaused]);

  // Request camera and load model
  const handleStartCamera = async () => {
    try {
      onError(null);
      onStatusChange('loading_model');
      setLoadingText('Loading Vision Model & COCO-SSD...');

      // 1. First ensure model is ready
      await loadCocoSsdModel((msg) => setLoadingText(msg));

      onStatusChange('permission_required');
      setLoadingText('Requesting camera access...');

      // 2. Request camera stream
      const constraints: MediaStreamConstraints = {
        audio: false,
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      onStartStreaming();
      onStatusChange('camera_active');
    } catch (err: any) {
      console.error('Camera or model start error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        onStatusChange('permission_denied');
        onError('Camera permission was denied. Please allow camera access in your browser settings.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        onStatusChange('error');
        onError('No camera was found on your device.');
      } else {
        onStatusChange('error');
        onError(err.message || 'Failed to initialize camera or vision model.');
      }
    }
  };

  // Stop camera stream cleanup
  const stopStream = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    lastDetectionsRef.current = [];
    isDetectingRef.current = false;
  }, []);

  // Handle detection loop
  useEffect(() => {
    if (!isStreaming || isPaused) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    let isRunning = true;

    const detectLoop = async () => {
      if (!isRunning) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (
        video &&
        video.readyState >= 2 &&
        !video.paused &&
        !video.ended &&
        canvas &&
        !isDetectingRef.current
      ) {
        isDetectingRef.current = true;

        try {
          // Perform inference
          const minScore = confidenceThreshold / 100;
          const { objects, latencyMs } = await detectObjects(video, minScore);
          lastDetectionsRef.current = objects;
          onDetectionsUpdate(objects, latencyMs);

          // Calculate FPS
          const now = performance.now();
          frameTimesRef.current.push(now);
          // Keep frame times for the last 1 second
          frameTimesRef.current = frameTimesRef.current.filter((t) => now - t <= 1000);
          onFpsUpdate(frameTimesRef.current.length);

          // Render canvas
          const ctx = canvas.getContext('2d');
          if (ctx) {
            drawDetections(
              ctx,
              objects,
              canvas.width,
              canvas.height,
              video.videoWidth || 640,
              video.videoHeight || 480,
              {
                showLabels: true,
                showConfidence: true,
                showScanEffect,
                scanYPercent,
                highlightId,
              }
            );
          }
        } catch (err) {
          console.error('Detection loop frame error:', err);
        } finally {
          isDetectingRef.current = false;
        }
      } else if (canvas && video && video.readyState >= 2) {
        // Redraw cached detections if paused or just re-rendering canvas scanline
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawDetections(
            ctx,
            lastDetectionsRef.current,
            canvas.width,
            canvas.height,
            video.videoWidth || 640,
            video.videoHeight || 480,
            {
              showLabels: true,
              showConfidence: true,
              showScanEffect,
              scanYPercent,
              highlightId,
            }
          );
        }
      }

      if (isRunning) {
        animationFrameRef.current = requestAnimationFrame(detectLoop);
      }
    };

    animationFrameRef.current = requestAnimationFrame(detectLoop);

    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [
    isStreaming,
    isPaused,
    confidenceThreshold,
    showScanEffect,
    scanYPercent,
    highlightId,
    onDetectionsUpdate,
    onFpsUpdate,
  ]);

  // Synchronize canvas dimensions with video container size
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current || !videoRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      canvasRef.current.width = rect.width;
      canvasRef.current.height = rect.height;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  // Take Snapshot
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const vWidth = videoRef.current.videoWidth || 1280;
    const vHeight = videoRef.current.videoHeight || 720;

    // Create offscreen merged canvas
    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = vWidth;
    snapCanvas.height = vHeight;
    const snapCtx = snapCanvas.getContext('2d');
    if (!snapCtx) return;

    // 1. Draw video frame
    snapCtx.drawImage(videoRef.current, 0, 0, vWidth, vHeight);

    // 2. Draw detections on full resolution
    drawDetections(
      snapCtx,
      lastDetectionsRef.current,
      vWidth,
      vHeight,
      vWidth,
      vHeight,
      {
        showLabels: true,
        showConfidence: true,
        showScanEffect: false,
      }
    );

    const dataUrl = snapCanvas.toDataURL('image/jpeg', 0.95);
    onTakeSnapshot(dataUrl);
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9] bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl flex items-center justify-center ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none aspect-auto' : ''
      }`}
    >
      {/* 1. Underlying HTML5 Video */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        onLoadedMetadata={() => {
          if (containerRef.current && canvasRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            canvasRef.current.width = rect.width;
            canvasRef.current.height = rect.height;
          }
        }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isStreaming ? 'opacity-100' : 'opacity-0 absolute'
        }`}
      />

      {/* 2. Precision HUD Canvas Overlay */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none z-10 ${
          isStreaming ? 'block' : 'hidden'
        }`}
      />

      {/* 3. Stream Controls Overlay (Top Right HUD) */}
      {isStreaming && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          <button
            onClick={captureSnapshot}
            title="Take Snapshot with Detections"
            className="p-2 rounded-lg bg-zinc-900/80 backdrop-blur-md border border-zinc-700/70 text-zinc-200 hover:text-white hover:bg-zinc-800 transition-all shadow-md cursor-pointer"
          >
            <SnapshotIcon className="w-4 h-4" />
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen View'}
            className="p-2 rounded-lg bg-zinc-900/80 backdrop-blur-md border border-zinc-700/70 text-zinc-200 hover:text-white hover:bg-zinc-800 transition-all shadow-md cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      )}

      {/* 4. Live Badge Indicator */}
      {isStreaming && (
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-zinc-200">
            <span
              className={`w-2 h-2 rounded-full ${
                isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'
              }`}
            />
            <span>{isPaused ? 'DETECTION PAUSED' : 'LIVE DETECT'}</span>
          </span>
        </div>
      )}

      {/* 5. Loading State Overlay */}
      {status === 'loading_model' && (
        <div className="absolute inset-0 z-30 bg-zinc-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 mb-4 animate-pulse">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h3 className="text-lg font-bold text-zinc-100">Loading Vision Model...</h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-sm">{loadingText}</p>
          <div className="w-48 h-1 bg-zinc-800 rounded-full mt-4 overflow-hidden">
            <div className="w-full h-full bg-emerald-500 rounded-full animate-indeterminate" />
          </div>
        </div>
      )}

      {/* 6. Permission Denied / Error State */}
      {(status === 'permission_denied' || status === 'error') && (
        <div className="absolute inset-0 z-30 bg-zinc-950/95 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-zinc-100">Camera Access Error</h3>
          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
            {errorMessage || 'Unable to access camera. Check device permissions.'}
          </p>
          <button
            onClick={handleStartCamera}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Camera</span>
          </button>
        </div>
      )}

      {/* 7. Empty Camera State (Ready to See with AI) */}
      {!isStreaming && status !== 'loading_model' && status !== 'error' && status !== 'permission_denied' && (
        <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 max-w-md z-20">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 mb-4 shadow-inner">
            <Camera className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-zinc-100 tracking-tight">
            Ready to See with AI?
          </h3>
          <p className="text-sm text-zinc-400 mt-1.5 mb-6 leading-relaxed">
            Allow camera access to start detecting objects in real time.
          </p>
          <button
            id="btn-start-camera-hero"
            onClick={handleStartCamera}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Object Detection</span>
          </button>
        </div>
      )}
    </div>
  );
};
