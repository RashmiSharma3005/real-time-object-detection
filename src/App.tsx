import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ControlsBar } from './components/ControlsBar';
import { CameraView } from './components/CameraView';
import { ImageUploadView } from './components/ImageUploadView';
import { DetectionDashboard } from './components/DetectionDashboard';
import { WorkshopChecklist } from './components/WorkshopChecklist';
import { SnapshotModal } from './components/SnapshotModal';
import { Footer } from './components/Footer';
import { DetectedObject, DetectionStatus, TabMode } from './types';
import { loadCocoSsdModel } from './utils/tfModel';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabMode>('camera');
  const [status, setStatus] = useState<DetectionStatus>('idle');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(50);
  const [showScanEffect, setShowScanEffect] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasMultipleCameras, setHasMultipleCameras] = useState<boolean>(false);
  const [modelReady, setModelReady] = useState(false);

  const [detections, setDetections] = useState<DetectedObject[]>([]);
  const [fps, setFps] = useState<number>(0);
  const [latencyMs, setLatencyMs] = useState<number>(0);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check multiple cameras
  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          const videoInputs = devices.filter((d) => d.kind === 'videoinput');
          setHasMultipleCameras(videoInputs.length > 1);
        })
        .catch(() => {});
    }
  }, []);

  // Pre-warm model in background for fast start
  useEffect(() => {
    loadCocoSsdModel()
      .then(() => {
        setModelReady(true);
      })
      .catch((err) => {
        console.warn('Initial model preload notice:', err);
      });
  }, []);

  const handleStartStreaming = useCallback(() => {
    setIsStreaming(true);
    setIsPaused(false);
  }, []);

  const handleStopStreaming = useCallback(() => {
    setIsStreaming(false);
    setIsPaused(false);
    setStatus('idle');
    setDetections([]);
    setFps(0);
    setLatencyMs(0);
  }, []);

  const handleTogglePause = () => {
    setIsPaused((prev) => {
      const next = !prev;
      setStatus(next ? 'detection_paused' : 'camera_active');
      return next;
    });
  };

  const handleSwitchCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
    // Restart camera with new facing mode
    if (isStreaming) {
      handleStopStreaming();
      setTimeout(() => {
        const startBtn = document.getElementById('btn-start-camera');
        startBtn?.click();
      }, 200);
    }
  };

  const handleClearResults = () => {
    setDetections([]);
    setFps(0);
    setLatencyMs(0);
  };

  const handleDetectionsUpdate = useCallback((newDetections: DetectedObject[], latency: number) => {
    setDetections(newDetections);
    setLatencyMs(latency);
  }, []);

  const handleFpsUpdate = useCallback((newFps: number) => {
    setFps(newFps);
  }, []);

  const handleSelectTab = (tab: TabMode) => {
    if (tab !== activeTab) {
      if (isStreaming) {
        handleStopStreaming();
      }
      setActiveTab(tab);
      setDetections([]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* 1. Header */}
      <Header status={status} modelReady={modelReady} />

      {/* 2. Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <HeroSection activeTab={activeTab} onSelectTab={handleSelectTab} />

        {/* 3. Main Stage: Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Center: Camera/Upload Stage (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {activeTab === 'camera' ? (
              <>
                <CameraView
                  status={status}
                  isStreaming={isStreaming}
                  isPaused={isPaused}
                  confidenceThreshold={confidenceThreshold}
                  showScanEffect={showScanEffect}
                  facingMode={facingMode}
                  onStatusChange={setStatus}
                  onDetectionsUpdate={handleDetectionsUpdate}
                  onFpsUpdate={handleFpsUpdate}
                  onTakeSnapshot={(url) => setSnapshotUrl(url)}
                  onStartStreaming={handleStartStreaming}
                  onStopStreaming={handleStopStreaming}
                  highlightId={highlightId}
                  errorMessage={errorMessage}
                  onError={setErrorMessage}
                />

                <ControlsBar
                  status={status}
                  isStreaming={isStreaming}
                  isPaused={isPaused}
                  confidenceThreshold={confidenceThreshold}
                  hasMultipleCameras={hasMultipleCameras}
                  showScanEffect={showScanEffect}
                  onStartCamera={() => {
                    const heroBtn = document.getElementById('btn-start-camera-hero');
                    heroBtn?.click();
                  }}
                  onStopCamera={handleStopStreaming}
                  onTogglePause={handleTogglePause}
                  onSwitchCamera={handleSwitchCamera}
                  onClearResults={handleClearResults}
                  onThresholdChange={setConfidenceThreshold}
                  onToggleScanEffect={() => setShowScanEffect((prev) => !prev)}
                  isLoading={status === 'loading_model' || status === 'permission_required'}
                />
              </>
            ) : (
              <ImageUploadView
                confidenceThreshold={confidenceThreshold}
                onDetectionsUpdate={handleDetectionsUpdate}
                highlightId={highlightId}
              />
            )}

            {/* Workshop Target Checklist */}
            <WorkshopChecklist detections={detections} />
          </div>

          {/* Right: Live Detection Dashboard (5 cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-20">
              <DetectionDashboard
                status={status}
                fps={fps}
                latencyMs={latencyMs}
                detections={detections}
                onHoverObject={setHighlightId}
              />
            </div>
          </div>
        </div>
      </main>

      {/* 4. Snapshot Modal */}
      <SnapshotModal snapshotUrl={snapshotUrl} onClose={() => setSnapshotUrl(null)} />

      {/* 5. Footer */}
      <Footer />
    </div>
  );
}
