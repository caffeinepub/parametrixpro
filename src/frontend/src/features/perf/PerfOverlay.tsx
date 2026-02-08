import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';

export function PerfOverlay() {
  const [fps, setFps] = useState(0);
  const [frameTime, setFrameTime] = useState(0);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let lastFrameTime = lastTime;

    const measurePerf = () => {
      const now = performance.now();
      frameCount++;

      const currentFrameTime = now - lastFrameTime;
      setFrameTime(currentFrameTime);
      lastFrameTime = now;

      if (now >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }

      requestAnimationFrame(measurePerf);
    };

    const rafId = requestAnimationFrame(measurePerf);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <Card className="absolute top-4 left-4 p-3 bg-card/95 backdrop-blur text-xs font-mono">
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">FPS:</span>
          <span className={fps >= 55 ? 'text-green-500' : fps >= 30 ? 'text-yellow-500' : 'text-red-500'}>
            {fps}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Frame:</span>
          <span>{frameTime.toFixed(2)}ms</span>
        </div>
      </div>
    </Card>
  );
}
