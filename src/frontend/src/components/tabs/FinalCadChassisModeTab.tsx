import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Download, Copy } from 'lucide-react';
import { type ModelState } from '../../features/model/useParametricChassisModel';
import { ModelStatusBanner } from '../ModelStatusBanner';
import { CadDrawingPanel } from '../../features/drawing/CadDrawingPanel';
import { exportSTL, exportDXF, exportSTEP, exportIGES } from '../../features/exports/exporters';
import { copyDrawingToClipboard } from '../../features/exports/clipboard';
import { toast } from 'sonner';

interface FinalCadChassisModeTabProps {
  modelState: ModelState;
}

export function FinalCadChassisModeTab({ modelState }: FinalCadChassisModeTabProps) {
  const [showDimensions, setShowDimensions] = useState(false);

  // Default to showing dimensions when model becomes successful
  useEffect(() => {
    if (modelState.status === 'success' && modelState.model) {
      setShowDimensions(true);
    }
  }, [modelState.status, modelState.model]);

  const handleExport = async (format: 'stl' | 'dxf' | 'step' | 'iges') => {
    if (!modelState.model) {
      toast.error('No model available for export');
      return;
    }

    try {
      switch (format) {
        case 'stl':
          await exportSTL(modelState.model);
          toast.success('STL file downloaded successfully');
          break;
        case 'dxf':
          await exportDXF(modelState.model);
          toast.success('DXF file downloaded successfully');
          break;
        case 'step':
          await exportSTEP(modelState.model);
          toast.info('STEP export is not available in browser-only mode');
          break;
        case 'iges':
          await exportIGES(modelState.model);
          toast.info('IGES export is not available in browser-only mode');
          break;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Export failed';
      
      // Check if it's an unsupported format error
      if (errorMessage.includes('browser-only mode')) {
        toast.info(errorMessage);
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const handleCopy = async () => {
    if (!modelState.model) {
      toast.error('No model available to copy');
      return;
    }

    try {
      await copyDrawingToClipboard();
      toast.success('Drawing copied to clipboard as SVG');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to copy drawing to clipboard';
      toast.error(errorMessage);
    }
  };

  const isModelAvailable = modelState.model && modelState.status === 'success';

  return (
    <div className="h-full flex flex-col">
      <ModelStatusBanner modelState={modelState} />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-[1600px] mx-auto">
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
            {/* Main drawings area - dominant content */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl">Engineering Drawings</CardTitle>
                      <CardDescription className="mt-1.5">
                        Production-ready orthographic and isometric views
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2">
                          <Label 
                            htmlFor="show-dimensions" 
                            className={`text-sm font-medium cursor-pointer ${!isModelAvailable ? 'text-muted-foreground' : ''}`}
                          >
                            Show Dimensions
                          </Label>
                          <Switch
                            id="show-dimensions"
                            checked={showDimensions}
                            onCheckedChange={setShowDimensions}
                            disabled={!isModelAvailable}
                          />
                        </div>
                        {!isModelAvailable && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Unavailable
                          </Badge>
                        )}
                        {isModelAvailable && (
                          <Badge variant="secondary" className="text-xs">
                            {showDimensions ? 'On' : 'Off'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CadDrawingPanel modelState={modelState} showDimensions={showDimensions} />
                </CardContent>
              </Card>
            </div>

            {/* Actions sidebar - visually secondary */}
            <div className="space-y-4">
              <Card className="bg-muted/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Copy Drawing</CardTitle>
                  <CardDescription className="text-xs">
                    Copy as SVG to paste into other applications
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={handleCopy} 
                    className="w-full"
                    size="sm"
                    disabled={!isModelAvailable}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy to Clipboard
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-muted/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Export Formats</CardTitle>
                  <CardDescription className="text-xs">
                    Download in various CAD formats
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    onClick={() => handleExport('stl')}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={!isModelAvailable}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    STL
                  </Button>
                  <Button
                    onClick={() => handleExport('dxf')}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={!isModelAvailable}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    DXF
                  </Button>
                  <Button
                    onClick={() => handleExport('step')}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={!isModelAvailable}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    STEP
                  </Button>
                  <Button
                    onClick={() => handleExport('iges')}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={!isModelAvailable}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    IGES
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
