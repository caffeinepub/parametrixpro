/**
 * Dimension overlay generation for engineering drawing views.
 * Creates dimension lines with arrowheads and English text labels with units (mm).
 */

import { isFiniteNumber, sanitizeCoordinate } from './svgSanitizers';

export interface DimensionLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  labelX: number;
  labelY: number;
}

export interface DimensionOverlay {
  lines: DimensionLine[];
  arrowheadMarkerId: string;
}

const ARROW_SIZE = 8;
const DIMENSION_OFFSET = 30; // Distance from edge to dimension line
const TEXT_OFFSET = 5; // Distance from dimension line to text

/**
 * Generate dimension overlay for Top View (Length and Width)
 */
export function generateTopViewDimensions(
  width: number,
  height: number,
  padding: number
): DimensionOverlay | null {
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0) {
    return null;
  }

  const lines: DimensionLine[] = [];

  // Horizontal dimension (width/length)
  const horizY = height + DIMENSION_OFFSET;
  if (isFiniteNumber(horizY)) {
    lines.push({
      x1: sanitizeCoordinate(0),
      y1: sanitizeCoordinate(horizY),
      x2: sanitizeCoordinate(width),
      y2: sanitizeCoordinate(horizY),
      label: `${width.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(width / 2),
      labelY: sanitizeCoordinate(horizY - TEXT_OFFSET)
    });
  }

  // Vertical dimension (height/width)
  const vertX = width + DIMENSION_OFFSET;
  if (isFiniteNumber(vertX)) {
    lines.push({
      x1: sanitizeCoordinate(vertX),
      y1: sanitizeCoordinate(0),
      x2: sanitizeCoordinate(vertX),
      y2: sanitizeCoordinate(height),
      label: `${height.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(vertX + TEXT_OFFSET),
      labelY: sanitizeCoordinate(height / 2)
    });
  }

  return lines.length > 0 ? { lines, arrowheadMarkerId: 'arrowhead-top' } : null;
}

/**
 * Generate dimension overlay for Front View (Width and Height)
 */
export function generateFrontViewDimensions(
  width: number,
  height: number,
  padding: number
): DimensionOverlay | null {
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0) {
    return null;
  }

  const lines: DimensionLine[] = [];

  // Horizontal dimension (width)
  const horizY = height + DIMENSION_OFFSET;
  if (isFiniteNumber(horizY)) {
    lines.push({
      x1: sanitizeCoordinate(0),
      y1: sanitizeCoordinate(horizY),
      x2: sanitizeCoordinate(width),
      y2: sanitizeCoordinate(horizY),
      label: `${width.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(width / 2),
      labelY: sanitizeCoordinate(horizY - TEXT_OFFSET)
    });
  }

  // Vertical dimension (height)
  const vertX = -DIMENSION_OFFSET;
  if (isFiniteNumber(vertX)) {
    lines.push({
      x1: sanitizeCoordinate(vertX),
      y1: sanitizeCoordinate(0),
      x2: sanitizeCoordinate(vertX),
      y2: sanitizeCoordinate(height),
      label: `${height.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(vertX - TEXT_OFFSET),
      labelY: sanitizeCoordinate(height / 2)
    });
  }

  return lines.length > 0 ? { lines, arrowheadMarkerId: 'arrowhead-front' } : null;
}

/**
 * Generate dimension overlay for Side View (Length and Height)
 */
export function generateSideViewDimensions(
  width: number,
  height: number,
  padding: number
): DimensionOverlay | null {
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0) {
    return null;
  }

  const lines: DimensionLine[] = [];

  // Horizontal dimension (length)
  const horizY = height + DIMENSION_OFFSET;
  if (isFiniteNumber(horizY)) {
    lines.push({
      x1: sanitizeCoordinate(0),
      y1: sanitizeCoordinate(horizY),
      x2: sanitizeCoordinate(width),
      y2: sanitizeCoordinate(horizY),
      label: `${width.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(width / 2),
      labelY: sanitizeCoordinate(horizY - TEXT_OFFSET)
    });
  }

  // Vertical dimension (height)
  const vertX = -DIMENSION_OFFSET;
  if (isFiniteNumber(vertX)) {
    lines.push({
      x1: sanitizeCoordinate(vertX),
      y1: sanitizeCoordinate(0),
      x2: sanitizeCoordinate(vertX),
      y2: sanitizeCoordinate(height),
      label: `${height.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(vertX - TEXT_OFFSET),
      labelY: sanitizeCoordinate(height / 2)
    });
  }

  return lines.length > 0 ? { lines, arrowheadMarkerId: 'arrowhead-side' } : null;
}

/**
 * Generate dimension overlay for Isometric View (overall extents)
 */
export function generateIsometricViewDimensions(
  width: number,
  height: number,
  padding: number,
  modelBounds: { min: number[]; max: number[] }
): DimensionOverlay | null {
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0) {
    return null;
  }

  const lines: DimensionLine[] = [];

  // For isometric, show overall dimensions at bottom and right
  const horizY = height + DIMENSION_OFFSET;
  if (isFiniteNumber(horizY)) {
    lines.push({
      x1: sanitizeCoordinate(0),
      y1: sanitizeCoordinate(horizY),
      x2: sanitizeCoordinate(width),
      y2: sanitizeCoordinate(horizY),
      label: `${width.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(width / 2),
      labelY: sanitizeCoordinate(horizY - TEXT_OFFSET)
    });
  }

  const vertX = width + DIMENSION_OFFSET;
  if (isFiniteNumber(vertX)) {
    lines.push({
      x1: sanitizeCoordinate(vertX),
      y1: sanitizeCoordinate(0),
      x2: sanitizeCoordinate(vertX),
      y2: sanitizeCoordinate(height),
      label: `${height.toFixed(1)} mm`,
      labelX: sanitizeCoordinate(vertX + TEXT_OFFSET),
      labelY: sanitizeCoordinate(height / 2)
    });
  }

  return lines.length > 0 ? { lines, arrowheadMarkerId: 'arrowhead-iso' } : null;
}

/**
 * Calculate expanded padding to accommodate dimension annotations
 */
export function calculateDimensionPadding(basePadding: number): number {
  return basePadding + DIMENSION_OFFSET + 20; // Extra space for text
}
