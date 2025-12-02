import React, { useRef, useEffect, useState } from 'react';
import { AnalysisResult, SaliencyPoint } from '../types';

interface HeatmapViewerProps {
  imageSrc: string;
  analysisData: AnalysisResult | null;
  opacity: number;
  showOriginal: boolean;
  showHeatmap: boolean;
  blur: number;
}

const HeatmapViewer: React.FC<HeatmapViewerProps> = ({
  imageSrc,
  analysisData,
  opacity,
  showOriginal,
  showHeatmap,
  blur,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [palette, setPalette] = useState<Uint8ClampedArray | null>(null);

  // Initialize the color palette (Blue -> Green -> Yellow -> Red)
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    
    // Smooth heatmap gradient similar to eye-tracking software
    gradient.addColorStop(0.0, 'rgba(0, 0, 255, 0)');
    gradient.addColorStop(0.1, 'rgba(0, 0, 255, 0.05)'); 
    gradient.addColorStop(0.25, 'rgba(0, 255, 255, 0.25)');
    gradient.addColorStop(0.5, 'rgba(0, 255, 0, 0.5)');
    gradient.addColorStop(0.75, 'rgba(255, 255, 0, 0.8)');
    gradient.addColorStop(1.0, 'rgba(255, 0, 0, 0.95)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1, 256);
    setPalette(ctx.getImageData(0, 0, 1, 256).data);
  }, []);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analysisData || !showHeatmap || !palette) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = dimensions;
    if (width === 0 || height === 0) return;

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    // --- Step 1: Create the Intensity Map (Grayscale) ---
    analysisData.points.forEach((point: SaliencyPoint) => {
      const x = (point.x / 100) * width;
      const y = (point.y / 100) * height;
      
      const baseSize = Math.min(width, height);
      let r = point.width 
        ? (point.width / 100) * width * 1.5 
        : baseSize * 0.12; 
        
      r = Math.max(r, 40);

      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      
      const alpha = Math.min(point.intensity * 0.5, 0.5); 
      
      grad.addColorStop(0, `rgba(0,0,0,${alpha})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.globalCompositeOperation = 'source-over'; 
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // --- Step 2: Colorize based on Alpha ---
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data; 

    for (let i = 0; i < data.length; i += 4) {
      const alphaVal = data[i + 3]; 
      
      if (alphaVal > 0) {
        const offset = alphaVal * 4; 
        data[i] = palette[offset];     
        data[i + 1] = palette[offset + 1]; 
        data[i + 2] = palette[offset + 2]; 
        data[i + 3] = palette[offset + 3]; 
      }
    }

    ctx.putImageData(imageData, 0, 0);

  }, [analysisData, dimensions, showHeatmap, palette]);

  return (
    <div 
      ref={containerRef}
      className="relative flex items-center justify-center bg-gray-100 dark:bg-zinc-900/50 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-inner max-w-full max-h-[80vh]"
    >
      <div className="relative inline-flex">
        {/* Layer 1: Original Image */}
        <img
          src={imageSrc}
          alt="Original UI"
          onLoad={handleImageLoad}
          className={`block max-w-full max-h-[80vh] object-contain transition-all duration-300`}
          style={{ 
            filter: `blur(${blur}px)`,
            opacity: showOriginal ? 1 : 0.2
          }}
        />

        {/* Layer 2: Heatmap Canvas Overlay */}
        <canvas
          ref={canvasRef}
          className={`absolute top-0 left-0 w-full h-full pointer-events-none transition-opacity duration-300`}
          style={{ 
            opacity: showHeatmap ? opacity : 0,
            mixBlendMode: 'normal'
           }}
        />
      </div>
    </div>
  );
};

export default HeatmapViewer;