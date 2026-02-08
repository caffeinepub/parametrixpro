import { type ParametricChassisModel } from '../model/solid/parametricChassisGenerator';
import {
  validateBounds,
  calculateSafePadding,
  createSafeViewBox,
  sanitizePathString,
  isFiniteNumber,
  safeProject2D
} from './svgSanitizers';
import {
  generateTopViewDimensions,
  generateFrontViewDimensions,
  generateSideViewDimensions,
  generateIsometricViewDimensions,
  calculateDimensionPadding,
  type DimensionOverlay
} from './dimensionsOverlay';

export interface DrawingView {
  name: string;
  paths: string[];
  viewBox: string;
  isEmpty: boolean;
  errorMessage?: string;
  dimensions?: DimensionOverlay;
  modelWidth?: number;
  modelHeight?: number;
}

export function deriveViews(model: ParametricChassisModel, showDimensions: boolean = false): DrawingView[] {
  const { vertices, edges, bounds } = model;
  
  // Validate bounds first
  const safeBounds = validateBounds(bounds.min, bounds.max);
  
  if (!safeBounds.isValid) {
    return createEmptyViews('Invalid model bounds');
  }
  
  // Check if we have valid edges
  if (edges.length === 0) {
    return createEmptyViews('No edges available for drawing');
  }
  
  // Validate edge indices
  const vertexCount = vertices.length / 3;
  for (let i = 0; i < edges.length; i++) {
    if (edges[i] >= vertexCount) {
      return createEmptyViews('Invalid edge indices');
    }
  }
  
  // Derive each view independently with isolated error handling
  return [
    safelyDeriveView(() => deriveTopView(vertices, edges, safeBounds, showDimensions), 'Top View'),
    safelyDeriveView(() => deriveFrontView(vertices, edges, safeBounds, showDimensions), 'Front View'),
    safelyDeriveView(() => deriveSideView(vertices, edges, safeBounds, showDimensions), 'Side View'),
    safelyDeriveView(() => deriveIsometricView(vertices, edges, safeBounds, showDimensions), 'Isometric View'),
  ];
}

/**
 * Safely derive a view with isolated error handling.
 * If derivation fails, return an empty view for that specific view only.
 */
function safelyDeriveView(deriveFn: () => DrawingView, viewName: string): DrawingView {
  try {
    return deriveFn();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'View generation failed';
    return {
      name: viewName,
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage
    };
  }
}

function createEmptyViews(errorMessage: string): DrawingView[] {
  const emptyView = (name: string): DrawingView => ({
    name,
    paths: [],
    viewBox: '0 0 100 100',
    isEmpty: true,
    errorMessage
  });
  
  return [
    emptyView('Top View'),
    emptyView('Front View'),
    emptyView('Side View'),
    emptyView('Isometric View')
  ];
}

function deriveTopView(
  vertices: Float32Array,
  edges: Uint32Array,
  bounds: ReturnType<typeof validateBounds>,
  showDimensions: boolean
): DrawingView {
  const paths: string[] = [];
  const width = bounds.max[0] - bounds.min[0];
  const height = bounds.max[1] - bounds.min[1];
  
  // Guard against degenerate dimensions
  if (width <= 0 || height <= 0) {
    return {
      name: 'Top View',
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'Degenerate view dimensions'
    };
  }
  
  const basePadding = calculateSafePadding(width, height);
  const padding = showDimensions ? calculateDimensionPadding(basePadding) : basePadding;

  for (let i = 0; i < edges.length; i += 2) {
    const idx1 = edges[i];
    const idx2 = edges[i + 1];

    const x1 = vertices[idx1 * 3] - bounds.min[0];
    const y1 = vertices[idx1 * 3 + 1] - bounds.min[1];
    const x2 = vertices[idx2 * 3] - bounds.min[0];
    const y2 = vertices[idx2 * 3 + 1] - bounds.min[1];
    
    // Validate coordinates
    if (!isFiniteNumber(x1) || !isFiniteNumber(y1) || !isFiniteNumber(x2) || !isFiniteNumber(y2)) {
      continue;
    }

    const pathString = `M ${x1} ${y1} L ${x2} ${y2}`;
    const sanitized = sanitizePathString(pathString);
    if (sanitized) {
      paths.push(sanitized);
    }
  }

  const viewBox = createSafeViewBox(-padding, -padding, width + padding * 2, height + padding * 2);
  
  const view: DrawingView = {
    name: 'Top View',
    paths,
    viewBox: viewBox || '0 0 100 100',
    isEmpty: paths.length === 0,
    modelWidth: width,
    modelHeight: height
  };

  if (showDimensions && !view.isEmpty) {
    view.dimensions = generateTopViewDimensions(width, height, padding) || undefined;
  }

  return view;
}

function deriveFrontView(
  vertices: Float32Array,
  edges: Uint32Array,
  bounds: ReturnType<typeof validateBounds>,
  showDimensions: boolean
): DrawingView {
  const paths: string[] = [];
  const width = bounds.max[1] - bounds.min[1];
  const height = bounds.max[2] - bounds.min[2];
  
  // Guard against degenerate dimensions
  if (width <= 0 || height <= 0) {
    return {
      name: 'Front View',
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'Degenerate view dimensions'
    };
  }
  
  const basePadding = calculateSafePadding(width, height);
  const padding = showDimensions ? calculateDimensionPadding(basePadding) : basePadding;

  for (let i = 0; i < edges.length; i += 2) {
    const idx1 = edges[i];
    const idx2 = edges[i + 1];

    // Y becomes X, Z becomes Y (flipped)
    const x1 = vertices[idx1 * 3 + 1] - bounds.min[1];
    const y1 = bounds.max[2] - vertices[idx1 * 3 + 2]; // Flip Z axis
    const x2 = vertices[idx2 * 3 + 1] - bounds.min[1];
    const y2 = bounds.max[2] - vertices[idx2 * 3 + 2]; // Flip Z axis
    
    // Validate coordinates
    if (!isFiniteNumber(x1) || !isFiniteNumber(y1) || !isFiniteNumber(x2) || !isFiniteNumber(y2)) {
      continue;
    }

    const pathString = `M ${x1} ${y1} L ${x2} ${y2}`;
    const sanitized = sanitizePathString(pathString);
    if (sanitized) {
      paths.push(sanitized);
    }
  }

  const viewBox = createSafeViewBox(-padding, -padding, width + padding * 2, height + padding * 2);
  
  const view: DrawingView = {
    name: 'Front View',
    paths,
    viewBox: viewBox || '0 0 100 100',
    isEmpty: paths.length === 0,
    modelWidth: width,
    modelHeight: height
  };

  if (showDimensions && !view.isEmpty) {
    view.dimensions = generateFrontViewDimensions(width, height, padding) || undefined;
  }

  return view;
}

function deriveSideView(
  vertices: Float32Array,
  edges: Uint32Array,
  bounds: ReturnType<typeof validateBounds>,
  showDimensions: boolean
): DrawingView {
  const paths: string[] = [];
  const width = bounds.max[0] - bounds.min[0];
  const height = bounds.max[2] - bounds.min[2];
  
  // Guard against degenerate dimensions
  if (width <= 0 || height <= 0) {
    return {
      name: 'Side View',
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'Degenerate view dimensions'
    };
  }
  
  const basePadding = calculateSafePadding(width, height);
  const padding = showDimensions ? calculateDimensionPadding(basePadding) : basePadding;

  for (let i = 0; i < edges.length; i += 2) {
    const idx1 = edges[i];
    const idx2 = edges[i + 1];

    // X becomes X, Z becomes Y (flipped)
    const x1 = vertices[idx1 * 3] - bounds.min[0];
    const y1 = bounds.max[2] - vertices[idx1 * 3 + 2]; // Flip Z axis
    const x2 = vertices[idx2 * 3] - bounds.min[0];
    const y2 = bounds.max[2] - vertices[idx2 * 3 + 2]; // Flip Z axis
    
    // Validate coordinates
    if (!isFiniteNumber(x1) || !isFiniteNumber(y1) || !isFiniteNumber(x2) || !isFiniteNumber(y2)) {
      continue;
    }

    const pathString = `M ${x1} ${y1} L ${x2} ${y2}`;
    const sanitized = sanitizePathString(pathString);
    if (sanitized) {
      paths.push(sanitized);
    }
  }

  const viewBox = createSafeViewBox(-padding, -padding, width + padding * 2, height + padding * 2);
  
  const view: DrawingView = {
    name: 'Side View',
    paths,
    viewBox: viewBox || '0 0 100 100',
    isEmpty: paths.length === 0,
    modelWidth: width,
    modelHeight: height
  };

  if (showDimensions && !view.isEmpty) {
    view.dimensions = generateSideViewDimensions(width, height, padding) || undefined;
  }

  return view;
}

function deriveIsometricView(
  vertices: Float32Array,
  edges: Uint32Array,
  bounds: ReturnType<typeof validateBounds>,
  showDimensions: boolean
): DrawingView {
  const paths: string[] = [];
  
  // Isometric projection angles
  const cos30 = Math.cos(Math.PI / 6);
  const sin30 = Math.sin(Math.PI / 6);
  
  // Create isometric projection function
  const isometricProjection = (x: number, y: number, z: number): [number, number] => {
    const px = (x - z) * cos30;
    const py = y + (x + z) * sin30;
    return [px, py];
  };
  
  const projectedPoints: Array<[number, number]> = [];
  
  // Project all vertices first to find bounds
  for (let i = 0; i < vertices.length / 3; i++) {
    const x = vertices[i * 3] - bounds.min[0];
    const y = vertices[i * 3 + 1] - bounds.min[1];
    const z = vertices[i * 3 + 2] - bounds.min[2];
    
    const projected = safeProject2D(x, y, z, isometricProjection);
    if (projected) {
      projectedPoints.push(projected);
    }
  }
  
  if (projectedPoints.length === 0) {
    return {
      name: 'Isometric View',
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'No valid projected points'
    };
  }
  
  // Find projected bounds
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [px, py] of projectedPoints) {
    minX = Math.min(minX, px);
    minY = Math.min(minY, py);
    maxX = Math.max(maxX, px);
    maxY = Math.max(maxY, py);
  }
  
  const width = maxX - minX;
  const height = maxY - minY;
  
  // Guard against degenerate dimensions
  if (width <= 0 || height <= 0) {
    return {
      name: 'Isometric View',
      paths: [],
      viewBox: '0 0 100 100',
      isEmpty: true,
      errorMessage: 'Degenerate view dimensions'
    };
  }
  
  const basePadding = calculateSafePadding(width, height);
  const padding = showDimensions ? calculateDimensionPadding(basePadding) : basePadding;

  // Generate edge paths
  for (let i = 0; i < edges.length; i += 2) {
    const idx1 = edges[i];
    const idx2 = edges[i + 1];

    const x1 = vertices[idx1 * 3] - bounds.min[0];
    const y1 = vertices[idx1 * 3 + 1] - bounds.min[1];
    const z1 = vertices[idx1 * 3 + 2] - bounds.min[2];
    
    const x2 = vertices[idx2 * 3] - bounds.min[0];
    const y2 = vertices[idx2 * 3 + 1] - bounds.min[1];
    const z2 = vertices[idx2 * 3 + 2] - bounds.min[2];
    
    const p1 = safeProject2D(x1, y1, z1, isometricProjection);
    const p2 = safeProject2D(x2, y2, z2, isometricProjection);
    
    if (!p1 || !p2) continue;
    
    // Translate to origin
    const px1 = p1[0] - minX;
    const py1 = p1[1] - minY;
    const px2 = p2[0] - minX;
    const py2 = p2[1] - minY;

    const pathString = `M ${px1} ${py1} L ${px2} ${py2}`;
    const sanitized = sanitizePathString(pathString);
    if (sanitized) {
      paths.push(sanitized);
    }
  }

  const viewBox = createSafeViewBox(-padding, -padding, width + padding * 2, height + padding * 2);
  
  const view: DrawingView = {
    name: 'Isometric View',
    paths,
    viewBox: viewBox || '0 0 100 100',
    isEmpty: paths.length === 0,
    modelWidth: width,
    modelHeight: height
  };

  if (showDimensions && !view.isEmpty) {
    view.dimensions = generateIsometricViewDimensions(width, height, padding, bounds) || undefined;
  }

  return view;
}
