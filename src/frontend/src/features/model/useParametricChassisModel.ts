import { useState, useEffect, useRef } from 'react';
import { type ChassisParams } from '../params/chassisParams';
import { type ParametricChassisModel } from './solid/parametricChassisGenerator';
import { validateSolidResult } from './regeneration/validateSolidResult';

export interface ModelState {
  model: ParametricChassisModel | null;
  status: 'idle' | 'generating' | 'success' | 'error';
  error: string | null;
  lastGenerated: number | null;
}

export function useParametricChassisModel(params: ChassisParams | null): ModelState {
  const [state, setState] = useState<ModelState>({
    model: null,
    status: 'idle',
    error: null,
    lastGenerated: null,
  });

  const workerRef = useRef<Worker | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!params) {
      return;
    }

    // Cancel any in-flight generation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setState(prev => ({ ...prev, status: 'generating', error: null }));

    // Initialize worker if needed
    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL('./regeneration/chassisWorker.ts', import.meta.url),
        { type: 'module' }
      );
    }

    const worker = workerRef.current;

    const handleMessage = (e: MessageEvent) => {
      if (signal.aborted) return;

      if (e.data.error) {
        setState({
          model: null,
          status: 'error',
          error: e.data.error,
          lastGenerated: null,
        });
        return;
      }

      const model = e.data as ParametricChassisModel;
      
      // Validate the model
      const validation = validateSolidResult(model);
      
      if (!validation.valid) {
        const errorMessage = `Model validation failed: ${validation.errors.join('; ')}`;
        setState({
          model: null,
          status: 'error',
          error: errorMessage,
          lastGenerated: null,
        });
        return;
      }

      setState({
        model,
        status: 'success',
        error: null,
        lastGenerated: Date.now(),
      });
    };

    const handleError = (error: ErrorEvent) => {
      if (signal.aborted) return;
      
      setState({
        model: null,
        status: 'error',
        error: error.message || 'Model generation failed',
        lastGenerated: null,
      });
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);

    // Send generation request
    worker.postMessage(params);

    return () => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
    };
  }, [params]);

  // Cleanup worker on unmount
  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  return state;
}
