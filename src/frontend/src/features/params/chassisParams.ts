export interface ChassisParams {
  structureType: 'automotive' | 'bike';
  length: number;
  width: number;
  height: number;
  tubeDiameter: number;
  material: 'steel' | 'aluminum' | 'carbon-fiber' | 'titanium';
  loadCapacity: number;
}

export const DEFAULT_PARAMS: ChassisParams = {
  structureType: 'automotive',
  length: 2500,
  width: 1500,
  height: 800,
  tubeDiameter: 50,
  material: 'steel',
  loadCapacity: 1000,
};

export interface ParamConstraints {
  min: number;
  max: number;
  step?: number;
}

export const PARAM_CONSTRAINTS: Record<string, ParamConstraints> = {
  length: { min: 500, max: 5000, step: 10 },
  width: { min: 300, max: 3000, step: 10 },
  height: { min: 200, max: 2000, step: 10 },
  tubeDiameter: { min: 10, max: 150, step: 1 },
  loadCapacity: { min: 50, max: 5000, step: 10 },
};

export function validateParam(key: keyof ChassisParams, value: any): string | null {
  if (key === 'structureType') {
    if (!['automotive', 'bike'].includes(value)) {
      return 'Invalid structure type';
    }
    return null;
  }

  if (key === 'material') {
    if (!['steel', 'aluminum', 'carbon-fiber', 'titanium'].includes(value)) {
      return 'Invalid material';
    }
    return null;
  }

  const constraints = PARAM_CONSTRAINTS[key];
  if (!constraints) return null;

  if (typeof value !== 'number' || isNaN(value)) {
    return 'Must be a valid number';
  }

  if (value < constraints.min) {
    return `Must be at least ${constraints.min}`;
  }

  if (value > constraints.max) {
    return `Must be at most ${constraints.max}`;
  }

  return null;
}

export function validateAllParams(params: ChassisParams): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const key of Object.keys(params) as Array<keyof ChassisParams>) {
    const error = validateParam(key, params[key]);
    if (error) {
      errors[key] = error;
    }
  }

  return errors;
}
