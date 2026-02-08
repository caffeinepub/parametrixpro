import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { type ChassisParamsHook } from '../../features/params/useChassisParams';
import { type ModelState } from '../../features/model/useParametricChassisModel';
import { ModelStatusBanner } from '../ModelStatusBanner';
import { toast } from 'sonner';

interface DimensionModeTabProps {
  chassisParams: ChassisParamsHook;
  modelState: ModelState;
  onNavigateTo3DPreview: () => void;
}

export function DimensionModeTab({ chassisParams, modelState, onNavigateTo3DPreview }: DimensionModeTabProps) {
  const { params, errors, updateParam } = chassisParams;

  const canNavigate = modelState.model && modelState.status === 'success';

  const handleContinue = () => {
    if (!canNavigate) {
      if (modelState.status === 'generating') {
        toast.info('Please wait for the model to finish generating');
      } else if (modelState.status === 'error') {
        toast.error('Please fix the errors before continuing');
      } else {
        toast.info('Please generate a valid model first');
      }
      return;
    }
    onNavigateTo3DPreview();
  };

  return (
    <div className="h-full flex flex-col">
      <ModelStatusBanner modelState={modelState} />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Chassis Parameters</CardTitle>
              <CardDescription>
                Define the parametric dimensions for your chassis. All changes automatically regenerate the model.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="structureType">Structure Type</Label>
                  <Select
                    value={params.structureType}
                    onValueChange={(value) => updateParam('structureType', value)}
                  >
                    <SelectTrigger id="structureType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="automotive">Automotive Frame</SelectItem>
                      <SelectItem value="bike">Bike Frame</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.structureType && (
                    <p className="text-xs text-destructive">{errors.structureType}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="material">Material</Label>
                  <Select
                    value={params.material}
                    onValueChange={(value) => updateParam('material', value)}
                  >
                    <SelectTrigger id="material">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="steel">Steel</SelectItem>
                      <SelectItem value="aluminum">Aluminum</SelectItem>
                      <SelectItem value="carbon-fiber">Carbon Fiber</SelectItem>
                      <SelectItem value="titanium">Titanium</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.material && (
                    <p className="text-xs text-destructive">{errors.material}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="length">Length (mm)</Label>
                  <Input
                    id="length"
                    type="number"
                    value={params.length}
                    onChange={(e) => updateParam('length', parseFloat(e.target.value))}
                    min={500}
                    max={5000}
                    step={10}
                    className={errors.length ? 'border-destructive' : ''}
                  />
                  {errors.length && (
                    <p className="text-xs text-destructive">{errors.length}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="width">Width (mm)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={params.width}
                    onChange={(e) => updateParam('width', parseFloat(e.target.value))}
                    min={300}
                    max={3000}
                    step={10}
                    className={errors.width ? 'border-destructive' : ''}
                  />
                  {errors.width && (
                    <p className="text-xs text-destructive">{errors.width}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height">Height (mm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={params.height}
                    onChange={(e) => updateParam('height', parseFloat(e.target.value))}
                    min={200}
                    max={2000}
                    step={10}
                    className={errors.height ? 'border-destructive' : ''}
                  />
                  {errors.height && (
                    <p className="text-xs text-destructive">{errors.height}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="tubeDiameter">Tube Diameter (mm)</Label>
                  <Input
                    id="tubeDiameter"
                    type="number"
                    value={params.tubeDiameter}
                    onChange={(e) => updateParam('tubeDiameter', parseFloat(e.target.value))}
                    min={10}
                    max={150}
                    step={1}
                    className={errors.tubeDiameter ? 'border-destructive' : ''}
                  />
                  {errors.tubeDiameter && (
                    <p className="text-xs text-destructive">{errors.tubeDiameter}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loadCapacity">Load Capacity (kg)</Label>
                  <Input
                    id="loadCapacity"
                    type="number"
                    value={params.loadCapacity}
                    onChange={(e) => updateParam('loadCapacity', parseFloat(e.target.value))}
                    min={50}
                    max={5000}
                    step={10}
                    className={errors.loadCapacity ? 'border-destructive' : ''}
                  />
                  {errors.loadCapacity && (
                    <p className="text-xs text-destructive">{errors.loadCapacity}</p>
                  )}
                </div>
              </div>

              {Object.keys(errors).length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Please correct the validation errors above before the model can be regenerated.
                  </AlertDescription>
                </Alert>
              )}

              <div className="pt-4 border-t">
                <Button 
                  onClick={handleContinue}
                  disabled={!canNavigate}
                  size="lg"
                  className="w-full"
                >
                  Continue to 3D Preview
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
                {!canNavigate && modelState.status === 'idle' && (
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    Adjust parameters to generate a model
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Parameter Constraints</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Length: 500-5000 mm</p>
              <p>• Width: 300-3000 mm</p>
              <p>• Height: 200-2000 mm</p>
              <p>• Tube Diameter: 10-150 mm</p>
              <p>• Load Capacity: 50-5000 kg</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
