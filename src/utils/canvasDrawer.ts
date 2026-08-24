import { DetectedObject } from '../types';
import { getColorForClass } from './labels';

interface DrawOptions {
  showLabels?: boolean;
  showConfidence?: boolean;
  showScanEffect?: boolean;
  scanYPercent?: number; // 0 to 1
  highlightId?: string | null;
}

export function drawDetections(
  ctx: CanvasRenderingContext2D,
  detections: DetectedObject[],
  canvasWidth: number,
  canvasHeight: number,
  sourceWidth: number,
  sourceHeight: number,
  options: DrawOptions = {}
) {
  const {
    showLabels = true,
    showConfidence = true,
    showScanEffect = false,
    scanYPercent = 0,
    highlightId = null,
  } = options;

  // Clear previous frame
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  if (canvasWidth === 0 || canvasHeight === 0 || sourceWidth === 0 || sourceHeight === 0) {
    return;
  }

  // Calculate scale factors
  const scaleX = canvasWidth / sourceWidth;
  const scaleY = canvasHeight / sourceHeight;

  // Draw optional subtle scanning laser
  if (showScanEffect && scanYPercent >= 0 && scanYPercent <= 1) {
    const scanY = scanYPercent * canvasHeight;
    const gradient = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    gradient.addColorStop(0, 'rgba(16, 185, 129, 0)');
    gradient.addColorStop(0.5, 'rgba(16, 185, 129, 0.25)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, scanY - 30, canvasWidth, 60);

    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(canvasWidth, scanY);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Render each bounding box with Clean Minimalism style
  detections.forEach((det, idx) => {
    const [origX, origY, origW, origH] = det.bbox;
    const x = origX * scaleX;
    const y = origY * scaleY;
    const w = origW * scaleX;
    const h = origH * scaleY;

    const isHighlighted = highlightId === det.id;
    const colorInfo = getColorForClass(det.class, idx);
    const strokeColor = colorInfo.stroke;

    ctx.save();

    // 1. Semi-transparent background fill
    ctx.fillStyle = isHighlighted ? 'rgba(255, 255, 255, 0.18)' : colorInfo.fill;
    ctx.fillRect(x, y, w, h);

    // 2. Subtle main border
    ctx.strokeStyle = isHighlighted ? '#ffffff' : strokeColor;
    ctx.lineWidth = isHighlighted ? 2.5 : 1.5;
    ctx.setLineDash([]);
    ctx.strokeRect(x, y, w, h);

    // 3. Crisp Corner HUD brackets
    const cornerLength = Math.min(18, w / 4, h / 4);
    ctx.lineWidth = isHighlighted ? 3.5 : 2.5;
    ctx.strokeStyle = isHighlighted ? '#ffffff' : strokeColor;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(x, y + cornerLength);
    ctx.lineTo(x, y);
    ctx.lineTo(x + cornerLength, y);
    ctx.stroke();

    // Top-Right
    ctx.beginPath();
    ctx.moveTo(x + w - cornerLength, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + cornerLength);
    ctx.stroke();

    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(x, y + h - cornerLength);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + cornerLength, y + h);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(x + w - cornerLength, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - cornerLength);
    ctx.stroke();

    // 4. Label Pill Badge
    if (showLabels) {
      const labelText = showConfidence
        ? `${det.displayName} — ${det.score}%`
        : det.displayName;

      ctx.font = '600 12px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
      const textMetrics = ctx.measureText(labelText);
      const textWidth = textMetrics.width;
      const pillHeight = 22;
      const pillWidth = textWidth + 16;
      const pillPadding = 8;

      // Position label above box if space permits, otherwise inside top
      let pillY = y - pillHeight - 4;
      if (pillY < 0) {
        pillY = y + 4;
      }
      let pillX = Math.max(4, Math.min(x, canvasWidth - pillWidth - 4));

      // Draw Pill Background with rounded corners
      const radius = 4;
      ctx.beginPath();
      ctx.moveTo(pillX + radius, pillY);
      ctx.lineTo(pillX + pillWidth - radius, pillY);
      ctx.quadraticCurveTo(pillX + pillWidth, pillY, pillX + pillWidth, pillY + radius);
      ctx.lineTo(pillX + pillWidth, pillY + pillHeight - radius);
      ctx.quadraticCurveTo(pillX + pillWidth, pillY + pillHeight, pillX + pillWidth - radius, pillY + pillHeight);
      ctx.lineTo(pillX + radius, pillY + pillHeight);
      ctx.quadraticCurveTo(pillX, pillY + pillHeight, pillX, pillY + pillHeight - radius);
      ctx.lineTo(pillX, pillY + radius);
      ctx.quadraticCurveTo(pillX, pillY, pillX + radius, pillY);
      ctx.closePath();

      // Solid dark pill with color accent indicator
      ctx.fillStyle = '#09090b';
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Dot indicator
      ctx.beginPath();
      ctx.arc(pillX + 8, pillY + pillHeight / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();

      // Text inside pill
      ctx.fillStyle = '#f4f4f5';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, pillX + 16, pillY + pillHeight / 2 + 0.5);
    }

    ctx.restore();
  });
}
