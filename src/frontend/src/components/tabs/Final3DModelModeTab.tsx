import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RotateCcw } from 'lucide-react';
import { type ModelState } from '../../features/model/useParametricChassisModel';
import { ChassisViewer3D } from '../../features/viewer/ChassisViewer3D';
import { ModelStatusBanner } from '../ModelStatusBanner';
import { PerfOverlay } from '../../features/perf/PerfOverlay';
import { DrawingPreviewPanel } from '../../features/drawing/DrawingPreviewPanel';

interface Final3DModelModeTabProps {
  modelState: ModelState;
}

export function Final3DModelModeTab({ modelState }: Final3DModelModeTabProps) {
  const [showPerf, setShowPerf] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  return (
    <div className="h-full flex flex-col">
      <ModelStatusBanner modelState={modelState} />
      
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* 3D Viewer - Takes 60% on large screens */}
        <div className="flex-1 lg:w-[60%] relative min-h-[400px]">
          <ChassisViewer3D modelState={modelState} resetTrigger={resetTrigger} />
          
          {showPerf && <PerfOverlay />}
          
          <Card className="absolute top-4 right-4 p-4 space-y-3 bg-card/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="perf-toggle" className="text-sm">Performance Overlay</Label>
              <Switch
                id="perf-toggle"
                checked={showPerf}
                onCheckedChange={setShowPerf}
              />
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResetTrigger(prev => prev + 1)}
              className="w-full"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Camera
            </Button>
          </Card>
        </div>

        {/* Drawing Preview - Takes 40% on large screens, stable mount */}
        <div className="flex-1 lg:w-[40%] overflow-auto">
          <DrawingPreviewPanel modelState={modelState} />
        </div>
      </div>
    </div>
  );
}
