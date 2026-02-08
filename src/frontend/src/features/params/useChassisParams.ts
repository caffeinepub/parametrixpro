import { useState, useCallback, useMemo } from 'react';
import { DEFAULT_PARAMS, validateParam, validateAllParams, type ChassisParams } from './chassisParams';

export interface ChassisParamsHook {
  params: ChassisParams;
  errors: Record<string, string>;
  validParams: ChassisParams | null;
  updateParam: (key: keyof ChassisParams, value: any) => void;
  resetParams: () => void;
}

export function useChassisParams(): ChassisParamsHook {
  const [params, setParams] = useState<ChassisParams>(DEFAULT_PARAMS);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateParam = useCallback((key: keyof ChassisParams, value: any) => {
    setParams(prev => ({ ...prev, [key]: value }));
    
    const error = validateParam(key, value);
    setErrors(prev => {
      const next = { ...prev };
      if (error) {
        next[key] = error;
      } else {
        delete next[key];
      }
      return next;
    });
  }, []);

  const resetParams = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    setErrors({});
  }, []);

  const validParams = useMemo(() => {
    const allErrors = validateAllParams(params);
    if (Object.keys(allErrors).length > 0) {
      return null;
    }
    return params;
  }, [params]);

  return {
    params,
    errors,
    validParams,
    updateParam,
    resetParams,
  };
}
