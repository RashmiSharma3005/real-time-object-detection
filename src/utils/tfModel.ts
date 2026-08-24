import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectedObject } from '../types';
import { formatLabel, getColorForClass } from './labels';

let loadedModel: cocoSsd.ObjectDetection | null = null;
let isLoadingModel = false;
let modelLoadPromise: Promise<cocoSsd.ObjectDetection> | null = null;

export async function initTensorFlow(): Promise<void> {
  try {
    await tf.ready();
    // Try to set webgl backend if available
    const currentBackend = tf.getBackend();
    if (currentBackend !== 'webgl') {
      try {
        await tf.setBackend('webgl');
      } catch (err) {
        console.warn('WebGL backend failed, using default backend:', currentBackend, err);
      }
    }
  } catch (error) {
    console.warn('TF initialization notice:', error);
  }
}

export async function loadCocoSsdModel(
  onProgress?: (msg: string) => void
): Promise<cocoSsd.ObjectDetection> {
  if (loadedModel) {
    return loadedModel;
  }

  if (isLoadingModel && modelLoadPromise) {
    return modelLoadPromise;
  }

  isLoadingModel = true;
  onProgress?.('Initializing TensorFlow.js WebGL engine...');

  modelLoadPromise = (async () => {
    try {
      await initTensorFlow();
      onProgress?.('Loading COCO-SSD Neural Network...');

      // Load model with mobilenet_v2 for balanced speed and accuracy
      const model = await cocoSsd.load({
        base: 'mobilenet_v2',
      });

      loadedModel = model;
      isLoadingModel = false;
      onProgress?.('Model Ready');
      return model;
    } catch (error) {
      isLoadingModel = false;
      modelLoadPromise = null;
      console.error('Failed to load COCO-SSD model:', error);
      throw error;
    }
  })();

  return modelLoadPromise;
}

export async function detectObjects(
  imageOrVideo: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  minScore = 0.5
): Promise<{ objects: DetectedObject[]; latencyMs: number }> {
  if (!loadedModel) {
    throw new Error('Model is not loaded yet');
  }

  const startTime = performance.now();
  
  // cocoSsd.detect accepts HTMLVideoElement, HTMLImageElement, HTMLCanvasElement
  const predictions = await loadedModel.detect(imageOrVideo, 20, minScore);
  const latencyMs = Math.round(performance.now() - startTime);

  const objects: DetectedObject[] = predictions
    .filter((p) => p.score >= minScore)
    .map((pred, index) => {
      const colorInfo = getColorForClass(pred.class, index);
      return {
        id: `${pred.class}-${index}-${Math.random().toString(36).substr(2, 6)}`,
        class: pred.class,
        displayName: formatLabel(pred.class),
        score: Math.round(pred.score * 100),
        bbox: pred.bbox, // [x, y, width, height]
        color: colorInfo.stroke,
      };
    });

  return { objects, latencyMs };
}
