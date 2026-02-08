import { type ParametricChassisModel } from '../solid/parametricChassisGenerator';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateSolidResult(model: ParametricChassisModel): ValidationResult {
  const errors: string[] = [];

  // Check for empty geometry
  if (model.vertices.length === 0) {
    errors.push('Model has no vertices');
  }

  if (model.indices.length === 0) {
    errors.push('Model has no faces');
  }

  // Check vertices array length is multiple of 3
  if (model.vertices.length % 3 !== 0) {
    errors.push('Vertices array length is not a multiple of 3');
  }

  // Check indices array length is multiple of 3
  if (model.indices.length % 3 !== 0) {
    errors.push('Indices array length is not a multiple of 3');
  }

  // Check edges array length is multiple of 2
  if (model.edges && model.edges.length % 2 !== 0) {
    errors.push('Edges array length is not a multiple of 2');
  }

  // Check bounds sanity
  const { min, max } = model.bounds;
  
  // Validate bounds are finite
  const boundsFinite = 
    isFinite(min[0]) && isFinite(min[1]) && isFinite(min[2]) &&
    isFinite(max[0]) && isFinite(max[1]) && isFinite(max[2]);
  
  if (!boundsFinite) {
    errors.push('Bounding box contains non-finite values');
  } else {
    // Check bounds are valid (min < max)
    if (min[0] >= max[0] || min[1] >= max[1] || min[2] >= max[2]) {
      errors.push('Invalid bounding box: min values must be less than max values');
    }
  }

  // Check for NaN or Infinity in vertices
  for (let i = 0; i < model.vertices.length; i++) {
    if (!isFinite(model.vertices[i])) {
      errors.push('Model contains invalid vertex coordinates (NaN or Infinity)');
      break;
    }
  }

  // Check index validity against vertex count
  const vertexCount = model.vertices.length / 3;
  for (let i = 0; i < model.indices.length; i++) {
    if (model.indices[i] >= vertexCount) {
      errors.push(`Model contains invalid face index ${model.indices[i]} (vertex count: ${vertexCount})`);
      break;
    }
  }

  // Check edge index validity
  if (model.edges) {
    for (let i = 0; i < model.edges.length; i++) {
      if (model.edges[i] >= vertexCount) {
        errors.push(`Model contains invalid edge index ${model.edges[i]} (vertex count: ${vertexCount})`);
        break;
      }
    }
  }

  // Validate bounds consistency with vertex data
  if (errors.length === 0 && model.vertices.length > 0) {
    let actualMin = [Infinity, Infinity, Infinity];
    let actualMax = [-Infinity, -Infinity, -Infinity];
    
    for (let i = 0; i < model.vertices.length; i += 3) {
      actualMin[0] = Math.min(actualMin[0], model.vertices[i]);
      actualMin[1] = Math.min(actualMin[1], model.vertices[i + 1]);
      actualMin[2] = Math.min(actualMin[2], model.vertices[i + 2]);
      actualMax[0] = Math.max(actualMax[0], model.vertices[i]);
      actualMax[1] = Math.max(actualMax[1], model.vertices[i + 1]);
      actualMax[2] = Math.max(actualMax[2], model.vertices[i + 2]);
    }
    
    // Allow small tolerance for floating point errors
    const tolerance = 0.001;
    const boundsMatch = 
      Math.abs(actualMin[0] - min[0]) < tolerance &&
      Math.abs(actualMin[1] - min[1]) < tolerance &&
      Math.abs(actualMin[2] - min[2]) < tolerance &&
      Math.abs(actualMax[0] - max[0]) < tolerance &&
      Math.abs(actualMax[1] - max[1]) < tolerance &&
      Math.abs(actualMax[2] - max[2]) < tolerance;
    
    if (!boundsMatch) {
      errors.push('Bounding box does not match actual vertex data');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
