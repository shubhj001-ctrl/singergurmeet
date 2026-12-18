import React, { useEffect, useRef } from 'react';

interface AcousticWaveCanvasProps {
  isAudioActive?: boolean;
}

export const AcousticWaveCanvas: React.FC<AcousticWaveCanvasProps> = ({ isAudioActive = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width * 0.5, y: height * 0.5, targetX: width * 0.5, targetY: height * 0.5 };
    let time = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (e: MouseEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    const render = () => {
      time += isAudioActive ? 0.028 : 0.012;
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      ctx.clearRect(0, 0, width, height);

      const waveCount = 5;
      const mouseInfluenceY = (pointer.y / height - 0.5) * 90;
      const mouseInfluenceX = pointer.x / width;

      for (let w = 0; w < waveCount; w++) {
        ctx.beginPath();
        const alpha = isAudioActive ? 0.16 - w * 0.022 : 0.085 - w * 0.012;
        ctx.strokeStyle =
          w === 0
            ? `rgba(217, 155, 78, ${alpha * 1.4})`
            : `rgba(243, 237, 226, ${Math.max(alpha, 0.02)})`;
        ctx.lineWidth = w === 0 ? 1.4 : 0.8;

        const baseY = height * (0.48 + (w - 2) * 0.055) + mouseInfluenceY * (0.4 + w * 0.1);
        const amplitude = (isAudioActive ? 48 : 26) + w * 8;
        const frequency = 0.0028 + w * 0.0007;

        for (let x = 0; x <= width; x += 14) {
          const distToCursor = Math.abs(x / width - mouseInfluenceX);
          const cursorBoost = Math.max(0, 1 - distToCursor * 3.2) * (isAudioActive ? 34 : 20);
          const y =
            baseY +
            Math.sin(x * frequency + time * (1 + w * 0.18) + w * 1.1) * (amplitude + cursorBoost) +
            Math.cos(x * frequency * 1.7 - time * 0.7) * (amplitude * 0.32);

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
    };
  }, [isAudioActive]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.9,
      }}
    />
  );
};
