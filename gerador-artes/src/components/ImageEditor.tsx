'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { TextPreset, TextLayer, eventTitleMap } from '@/lib/textPresets';
import { EventType, Format } from '@/types';
import { Download, RotateCcw } from 'lucide-react';

interface EditorData {
  eventType: EventType;
  date: string;
  time: string;
  churchName: string;
  address: string;
  theme?: string;
  verse?: string;
  speaker?: string;
}

interface Props {
  templateUrl: string;
  preset: TextPreset;
  data: EditorData;
  format: Format;
}

const FORMAT_SIZES: Record<Format, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 },
  feed: { w: 1080, h: 1080 },
  poster: { w: 2480, h: 3508 },
};

export default function ImageEditor({ templateUrl, preset, data, format }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const { w: CANVAS_W, h: CANVAS_H } = FORMAT_SIZES[format];

  const replacePlaceholders = useCallback(
    (text: string): string => {
      const titles = eventTitleMap[data.eventType] || { line1: 'CULTO', line2: '' };
      const subtitle = data.theme || data.verse || data.speaker || '';

      return text
        .replace('{TITULO_L1}', titles.line1)
        .replace('{TITULO_L2}', titles.line2)
        .replace('{SUBTITULO}', subtitle)
        .replace('{DATA}', data.date || '')
        .replace('{HORARIO}', data.time || '')
        .replace('{IGREJA}', data.churchName || '')
        .replace('{ENDERECO}', data.address || '')
        .replace('{VERSICULO}', data.verse || '')
        .replace('{PRELETOR}', data.speaker || '');
    },
    [data]
  );

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    // 1. Draw template image (cover fit)
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = CANVAS_W / CANVAS_H;
    let drawW: number, drawH: number, drawX: number, drawY: number;

    if (imgRatio > canvasRatio) {
      drawH = CANVAS_H;
      drawW = drawH * imgRatio;
      drawX = (CANVAS_W - drawW) / 2;
      drawY = 0;
    } else {
      drawW = CANVAS_W;
      drawH = drawW / imgRatio;
      drawX = 0;
      drawY = (CANVAS_H - drawH) / 2;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    // 2. Overlay gradient
    if (preset.overlayGradient) {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      for (const stop of preset.overlayGradient.stops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 3. Draw golden border for elegante
    if (preset.id === 'elegante') {
      const borderInset = 40;
      ctx.strokeStyle = 'rgba(212,168,83,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(borderInset, borderInset, CANVAS_W - borderInset * 2, CANVAS_H - borderInset * 2);

      // Corner flourishes
      const cs = 25;
      const corners = [
        [borderInset, borderInset],
        [CANVAS_W - borderInset, borderInset],
        [borderInset, CANVAS_H - borderInset],
        [CANVAS_W - borderInset, CANVAS_H - borderInset],
      ];
      ctx.strokeStyle = 'rgba(212,168,83,0.6)';
      ctx.lineWidth = 2.5;
      for (const [cx, cy] of corners) {
        const sx = cx === borderInset ? 1 : -1;
        const sy = cy === borderInset ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(cx + sx * cs, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * cs);
        ctx.stroke();
      }
    }

    // 4. Draw tag background for moderno
    if (preset.id === 'moderno') {
      const tagText = replacePlaceholders('{DATA}');
      if (tagText) {
        ctx.font = `700 22px "Inter", sans-serif`;
        const tagW = ctx.measureText(tagText).width + 30;
        const tagH = 36;
        const tagX = CANVAS_W / 2 - tagW / 2;
        const tagY = CANVAS_H * 0.12 - tagH / 2 - 4;

        ctx.fillStyle = '#d4a853';
        const r = 6;
        ctx.beginPath();
        ctx.moveTo(tagX + r, tagY);
        ctx.lineTo(tagX + tagW - r, tagY);
        ctx.quadraticCurveTo(tagX + tagW, tagY, tagX + tagW, tagY + r);
        ctx.lineTo(tagX + tagW, tagY + tagH - r);
        ctx.quadraticCurveTo(tagX + tagW, tagY + tagH, tagX + tagW - r, tagY + tagH);
        ctx.lineTo(tagX + r, tagY + tagH);
        ctx.quadraticCurveTo(tagX, tagY + tagH, tagX, tagY + tagH - r);
        ctx.lineTo(tagX, tagY + r);
        ctx.quadraticCurveTo(tagX, tagY, tagX + r, tagY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 5. Render text layers
    for (const layer of preset.layers) {
      const text = replacePlaceholders(layer.text);
      if (!text || text.trim() === '') continue;

      const displayText = layer.textTransform === 'uppercase' ? text.toUpperCase() : text;
      const fontSize = Math.round(layer.fontSize * (CANVAS_W / 1080));

      ctx.font = `${layer.fontWeight} ${fontSize}px "${layer.fontFamily}", sans-serif`;
      ctx.textAlign = layer.textAlign;
      ctx.textBaseline = 'middle';

      const x = layer.x * CANVAS_W;
      const y = layer.y * CANVAS_H;
      const maxWidth = layer.maxWidth ? layer.maxWidth * CANVAS_W : undefined;

      // Shadow
      ctx.shadowColor = layer.shadowColor;
      ctx.shadowBlur = layer.shadowBlur * (CANVAS_W / 1080);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = layer.shadowOffsetY * (CANVAS_W / 1080);

      // Stroke
      if (layer.strokeColor && layer.strokeWidth) {
        ctx.strokeStyle = layer.strokeColor;
        ctx.lineWidth = layer.strokeWidth * (CANVAS_W / 1080);
        ctx.lineJoin = 'round';
        if (maxWidth) {
          ctx.strokeText(displayText, x, y, maxWidth);
        } else {
          ctx.strokeText(displayText, x, y);
        }
      }

      // Fill
      ctx.fillStyle = layer.color;
      if (maxWidth) {
        ctx.fillText(displayText, x, y, maxWidth);
      } else {
        ctx.fillText(displayText, x, y);
      }

      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }
  }, [CANVAS_W, CANVAS_H, preset, replacePlaceholders]);

  // Load image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
    };
    img.src = templateUrl;
  }, [templateUrl]);

  // Render when image loads or data/preset changes
  useEffect(() => {
    if (!imageLoaded) return;

    // Wait for fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderCanvas();
      });
    } else {
      renderCanvas();
    }
  }, [imageLoaded, renderCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    const titles = eventTitleMap[data.eventType] || { line1: 'arte', line2: '' };
    const name = `${titles.line1}-${titles.line2}-${data.date || 'arte'}`.replace(/\s+/g, '-').toLowerCase();
    link.download = `${name}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const previewScale = CANVAS_W > 1200 ? 0.2 : CANVAS_W > 1000 ? 0.28 : 0.35;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Canvas Preview */}
      <div
        className="relative rounded-xl overflow-hidden border-2 border-border shadow-2xl"
        style={{
          width: CANVAS_W * previewScale,
          height: CANVAS_H * previewScale,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
          }}
        />
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-card">
            <RotateCcw className="w-6 h-6 text-muted animate-spin" />
          </div>
        )}
      </div>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        disabled={!imageLoaded}
        className="flex items-center gap-2 px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-background font-bold text-sm transition-all disabled:opacity-50"
      >
        <Download className="w-5 h-5" />
        Baixar Imagem ({CANVAS_W}×{CANVAS_H})
      </button>
    </div>
  );
}
