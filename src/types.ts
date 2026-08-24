export interface DetectedObject {
  id: string;
  class: string;
  displayName: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
  color: string;
}

export type DetectionStatus =
  | 'idle'
  | 'loading_model'
  | 'model_ready'
  | 'camera_active'
  | 'detection_paused'
  | 'permission_required'
  | 'permission_denied'
  | 'error';

export interface DetectionStats {
  fps: number;
  latencyMs: number;
  totalObjects: number;
  activeClassesCount: Record<string, number>;
}

export type TabMode = 'camera' | 'upload';

export interface WorkshopItem {
  id: string;
  label: string;
  displayName: string;
  iconName: string;
  detectedCount: number;
}
