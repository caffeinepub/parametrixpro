import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { type ModelState } from '../model/useParametricChassisModel';
import { deriveViews } from './deriveViews';

interface DrawingPreviewPanelProps {
  modelState: ModelState;
}

export function DrawingPreviewPanel({ modelState }: DrawingPreviewPanelProps) {
  const views = useMemo(() => {
    if (!modelState.model) return [];
    // Show isometric view as the primary preview (most representative)
    return deriveViews(modelState.model, false);
  }, [modelState.model]);

  // Key animation to stable model generation signal to prevent flicker on unrelated re-renders
  const animationKey = useMemo(() => {
    if (!modelState.model || !modelState.lastGenerated) return 'no-preview';
    return `preview-${modelState.lastGenerated}`;
  }, [modelState.model, modelState.lastGenerated]);

  const isometricView = views.find(v => v.name === 'Isometric View');

  if (!modelState.model) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Drawing Preview</CardTitle>
          <CardDescription>
            Engineering drawing preview will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-12">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <p>No model available for drawing preview</p>
            <p className="text-sm mt-2">Generate a model in Dimension Mode to see the preview</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (modelState.status === 'generating') {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Drawing Preview</CardTitle>
          <CardDescription>
            Engineering drawing preview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-12">
            <div className="animate-pulse">
              <div className="h-12 w-12 mx-auto mb-4 rounded-full bg-muted" />
              <p>Generating drawing preview...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isometricView || isometricView.isEmpty) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Drawing Preview</CardTitle>
          <CardDescription>
            Engineering drawing preview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-12">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-amber-500" />
            <p>{isometricView?.errorMessage || 'Unable to generate drawing preview'}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Drawing Preview</CardTitle>
        <CardDescription>
          Isometric engineering view of your chassis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div 
          key={animationKey}
          className="animate-cad-draw-in motion-reduce:animate-none motion-reduce:opacity-100"
        >
          <svg
            viewBox={isometricView.viewBox}
            className="w-full h-auto border border-border bg-white rounded"
            style={{ minHeight: '300px' }}
            xmlns="http://www.w3.org/2000/svg"
          >
            <g 
              stroke="#000000" 
              strokeWidth="1.5" 
              fill="none" 
              strokeLinecap="round"
            >
              {isometricView.paths.map((path, pathIdx) => (
                <path key={pathIdx} d={path} />
              ))}
            </g>
          </svg>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-4">
          View all engineering drawings in Final CAD Chassis Mode
        </p>
      </CardContent>
    </Card>
  );
}
