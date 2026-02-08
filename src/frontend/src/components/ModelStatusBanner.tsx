import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { type ModelState } from '../features/model/useParametricChassisModel';

interface ModelStatusBannerProps {
  modelState: ModelState;
}

export function ModelStatusBanner({ modelState }: ModelStatusBannerProps) {
  if (modelState.status === 'generating') {
    return (
      <Alert className="rounded-none border-x-0 border-t-0">
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertDescription>
          Generating parametric chassis model...
        </AlertDescription>
      </Alert>
    );
  }

  if (modelState.status === 'error') {
    return (
      <Alert variant="destructive" className="rounded-none border-x-0 border-t-0">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {modelState.error || 'Failed to generate model'}
        </AlertDescription>
      </Alert>
    );
  }

  if (modelState.status === 'success' && modelState.lastGenerated) {
    return (
      <Alert className="rounded-none border-x-0 border-t-0 bg-accent/50">
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          Model generated successfully at {new Date(modelState.lastGenerated).toLocaleTimeString()}
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
