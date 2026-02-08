/**
 * SVG safety utilities for preventing NaN/Infinity coordinates and invalid viewBoxes
 */

export interface SafeViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Check if a number is finite and safe for SVG rendering
 */
export function isFiniteNumber(value: number): boolean {
  return typeof value === 'number' && isFinite(value);
}

/**
 * Sanitize a single coordinate value, returning 0 for invalid values
 */
export function sanitizeCoordinate(value: number): number {
  return isFiniteNumber(value) ? value : 0;
}

/**
 * Sanitize an SVG path string, ensuring all coordinates are finite
 */
export function sanitizePathString(path: string): string | null {
  // Extract all numbers from the path
  const numbers = path.match(/-?\d+\.?\d*/g);
  if (!numbers) return null;
  
  // Check if all numbers are finite
  for (const num of numbers) {
    const value = parseFloat(num);
    if (!isFiniteNumber(value)) {
      return null;
    }
  }
  
  return path;
}

/**
 * Create a safe viewBox string with validated dimensions
 */
export function createSafeViewBox(
  x: number,
  y: number,
  width: number,
  height: number
): string | null {
  // Validate all inputs are finite
  if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(width) || !isFiniteNumber(height)) {
    return null;
  }
  
  // Ensure positive dimensions
  if (width <= 0 || height <= 0) {
    return null;
  }
  
  return `${x} ${y} ${width} ${height}`;
}

/**
 * Calculate safe padding based on view dimensions
 */
export function calculateSafePadding(width: number, height: number): number {
  if (!isFiniteNumber(width) || !isFiniteNumber(height)) {
    return 10; // Default fallback
  }
  
  const maxDim = Math.max(width, height);
  const padding = Math.max(10, maxDim * 0.05);
  
  return isFiniteNumber(padding) ? padding : 10;
}

/**
 * Validate model bounds and return safe bounds or error state
 */
export function validateBounds(
  min: number[],
  max: number[]
): { isValid: boolean; min: number[]; max: number[] } {
  if (!min || !max || min.length !== 3 || max.length !== 3) {
    return { isValid: false, min: [0, 0, 0], max: [0, 0, 0] };
  }
  
  // Check all coordinates are finite
  for (let i = 0; i < 3; i++) {
    if (!isFiniteNumber(min[i]) || !isFiniteNumber(max[i])) {
      return { isValid: false, min: [0, 0, 0], max: [0, 0, 0] };
    }
  }
  
  // Check min < max for all axes
  for (let i = 0; i < 3; i++) {
    if (min[i] >= max[i]) {
      return { isValid: false, min: [0, 0, 0], max: [0, 0, 0] };
    }
  }
  
  return { isValid: true, min, max };
}

/**
 * Safe 2D projection helper that validates output
 */
export function safeProject2D(
  x: number,
  y: number,
  z: number,
  projectionFn: (x: number, y: number, z: number) => [number, number]
): [number, number] | null {
  if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) {
    return null;
  }
  
  try {
    const [px, py] = projectionFn(x, y, z);
    
    if (!isFiniteNumber(px) || !isFiniteNumber(py)) {
      return null;
    }
    
    return [px, py];
  } catch {
    return null;
  }
}
