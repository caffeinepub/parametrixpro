import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { type ModelState } from '../model/useParametricChassisModel';
import { deriveViews } from './deriveViews';

interface CadDrawingPanelProps {
  modelState: ModelState;
  showDimensions?: boolean;
}

export function CadDrawingPanel({ modelState, showDimensions = false }: CadDrawingPanelProps) {
  const views = useMemo(() => {
    if (!modelState.model) return [];
    return deriveViews(modelState.model, showDimensions);
  }, [modelState.model, showDimensions]);

  // Create a stable key for animation re-triggering based on model generation + dimensions state
  const animationKey = useMemo(() => {
    if (!modelState.model || !modelState.lastGenerated) return 'no-model';
    return `${modelState.lastGenerated}-${showDimensions}`;
  }, [modelState.model, modelState.lastGenerated, showDimensions]);

  if (!modelState.model) {
    return (
      <div className="text-center text-muted-foreground py-12">
        No model available for drawing generation
      </div>
    );
  }

  // Always render all four views in consistent order
  const viewNames = ['Top View', 'Front View', 'Side View', 'Isometric View'];
  const orderedViews = viewNames.map(name => 
    views.find(v => v.name === name) || {
      name,
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'View not available'
    }
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="cad-drawing-container">
      {orderedViews.map((view, idx) => (
        <Card key={view.name} className="bg-background border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{view.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="w-full border border-border bg-white rounded-sm overflow-hidden"
              style={{ minHeight: '280px', aspectRatio: '4/3' }}
            >
              {view.isEmpty ? (
                <div className="w-full h-full flex items-center justify-center p-6">
                  <div className="text-center text-muted-foreground">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
                    <p className="text-sm">
                      {view.errorMessage || 'No drawing data available'}
                    </p>
                  </div>
                </div>
              ) : (
                <div 
                  key={`${animationKey}-${idx}`}
                  className="w-full h-full motion-reduce:animate-none motion-reduce:opacity-100"
                  style={{
                    animation: `cad-draw-in-stagger 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 0.08}s both`
                  }}
                >
                  <svg
                    viewBox={view.viewBox}
                    className="w-full h-full"
                    xmlns="http://www.w3.org/2000/svg"
                    data-view-name={view.name}
                    preserveAspectRatio="xMidYMid meet"
                  >
                    {/* Define arrowhead marker if dimensions are shown */}
                    {view.dimensions && (
                      <defs>
                        <marker
                          id={view.dimensions.arrowheadMarkerId}
                          markerWidth="10"
                          markerHeight="10"
                          refX="5"
                          refY="5"
                          orient="auto"
                          markerUnits="strokeWidth"
                        >
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#666666" />
                        </marker>
                      </defs>
                    )}
                    
                    {/* Model linework */}
                    <g 
                      stroke="#000000" 
                      strokeWidth="1.5" 
                      fill="none" 
                      strokeLinecap="round"
                      data-layer="model"
                    >
                      {view.paths.map((path, pathIdx) => (
                        <path key={pathIdx} d={path} />
                      ))}
                    </g>

                    {/* Dimension overlay */}
                    {view.dimensions && (
                      <g 
                        stroke="#666666" 
                        strokeWidth="1" 
                        fill="none"
                        data-layer="dimensions"
                      >
                        {view.dimensions.lines.map((line, lineIdx) => (
                          <g key={lineIdx}>
                            {/* Dimension line with arrowheads */}
                            <line
                              x1={line.x1}
                              y1={line.y1}
                              x2={line.x2}
                              y2={line.y2}
                              markerStart={`url(#${view.dimensions!.arrowheadMarkerId})`}
                              markerEnd={`url(#${view.dimensions!.arrowheadMarkerId})`}
                            />
                            {/* Extension lines */}
                            {line.y1 === line.y2 && (
                              <>
                                <line x1={line.x1} y1={line.y1 - 10} x2={line.x1} y2={line.y1 + 5} />
                                <line x1={line.x2} y1={line.y2 - 10} x2={line.x2} y2={line.y2 + 5} />
                              </>
                            )}
                            {line.x1 === line.x2 && (
                              <>
                                <line x1={line.x1 - 10} y1={line.y1} x2={line.x1 + 5} y2={line.y1} />
                                <line x1={line.x2 - 10} y1={line.y2} x2={line.x2 + 5} y2={line.y2} />
                              </>
                            )}
                            {/* Dimension text */}
                            <text
                              x={line.labelX}
                              y={line.labelY}
                              fill="#333333"
                              fontSize="12"
                              fontFamily="Arial, sans-serif"
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              {line.label}
                            </text>
                          </g>
                        ))}
                      </g>
                    )}
                  </svg>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
