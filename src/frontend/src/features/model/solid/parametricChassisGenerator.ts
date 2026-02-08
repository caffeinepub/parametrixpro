import { type ChassisParams } from '../../params/chassisParams';
import { createJointTransition, createFilletEdge } from './jointsAndFillets';

export interface ParametricChassisModel {
  vertices: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  edges: Uint32Array;
  bounds: { min: [number, number, number]; max: [number, number, number] };
  metadata: {
    params: ChassisParams;
    vertexCount: number;
    faceCount: number;
    edgeCount: number;
  };
}

interface Tube {
  start: [number, number, number];
  end: [number, number, number];
  radius: number;
}

export function generateParametricChassis(params: ChassisParams): ParametricChassisModel {
  const tubes = generateChassisStructure(params);
  const geometry = generateSolidGeometry(tubes, params);
  
  return geometry;
}

function generateChassisStructure(params: ChassisParams): Tube[] {
  const { structureType, length, width, height, tubeDiameter } = params;
  const radius = tubeDiameter / 2;
  const tubes: Tube[] = [];

  if (structureType === 'automotive') {
    // Automotive chassis: ladder frame with cross members
    const halfWidth = width / 2;
    const halfHeight = height / 2;

    // Main longitudinal rails (left and right)
    tubes.push({
      start: [0, -halfWidth, -halfHeight],
      end: [length, -halfWidth, -halfHeight],
      radius,
    });
    tubes.push({
      start: [0, halfWidth, -halfHeight],
      end: [length, halfWidth, -halfHeight],
      radius,
    });

    // Cross members
    const numCrossMembers = 5;
    for (let i = 0; i < numCrossMembers; i++) {
      const x = (length / (numCrossMembers - 1)) * i;
      tubes.push({
        start: [x, -halfWidth, -halfHeight],
        end: [x, halfWidth, -halfHeight],
        radius: radius * 0.8,
      });
    }

    // Vertical supports at corners
    tubes.push({
      start: [0, -halfWidth, -halfHeight],
      end: [0, -halfWidth, halfHeight],
      radius: radius * 0.9,
    });
    tubes.push({
      start: [0, halfWidth, -halfHeight],
      end: [0, halfWidth, halfHeight],
      radius: radius * 0.9,
    });
    tubes.push({
      start: [length, -halfWidth, -halfHeight],
      end: [length, -halfWidth, halfHeight],
      radius: radius * 0.9,
    });
    tubes.push({
      start: [length, halfWidth, -halfHeight],
      end: [length, halfWidth, halfHeight],
      radius: radius * 0.9,
    });

    // Top rails
    tubes.push({
      start: [0, -halfWidth, halfHeight],
      end: [length, -halfWidth, halfHeight],
      radius: radius * 0.7,
    });
    tubes.push({
      start: [0, halfWidth, halfHeight],
      end: [length, halfWidth, halfHeight],
      radius: radius * 0.7,
    });
  } else {
    // Bike frame: diamond frame structure
    const halfWidth = width / 2;
    
    // Head tube position
    const headX = length * 0.1;
    const headZ = height * 0.7;
    
    // Seat tube position
    const seatX = length * 0.4;
    const seatZ = height * 0.9;
    
    // Bottom bracket
    const bbX = length * 0.45;
    const bbZ = height * 0.2;
    
    // Rear dropout
    const rearX = length * 0.85;
    const rearZ = height * 0.3;

    // Top tube
    tubes.push({
      start: [headX, 0, headZ],
      end: [seatX, 0, seatZ],
      radius,
    });

    // Down tube
    tubes.push({
      start: [headX, 0, headZ],
      end: [bbX, 0, bbZ],
      radius: radius * 1.1,
    });

    // Seat tube
    tubes.push({
      start: [seatX, 0, seatZ],
      end: [bbX, 0, bbZ],
      radius: radius * 1.05,
    });

    // Chain stays (left and right)
    tubes.push({
      start: [bbX, -halfWidth * 0.3, bbZ],
      end: [rearX, -halfWidth * 0.3, rearZ],
      radius: radius * 0.8,
    });
    tubes.push({
      start: [bbX, halfWidth * 0.3, bbZ],
      end: [rearX, halfWidth * 0.3, rearZ],
      radius: radius * 0.8,
    });

    // Seat stays (left and right)
    tubes.push({
      start: [seatX, -halfWidth * 0.3, seatZ],
      end: [rearX, -halfWidth * 0.3, rearZ],
      radius: radius * 0.7,
    });
    tubes.push({
      start: [seatX, halfWidth * 0.3, seatZ],
      end: [rearX, halfWidth * 0.3, rearZ],
      radius: radius * 0.7,
    });
  }

  return tubes;
}

function generateSolidGeometry(tubes: Tube[], params: ChassisParams): ParametricChassisModel {
  const vertices: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const edges: number[] = [];

  const segmentsPerTube = 16;
  const ringsPerTube = 2;

  for (const tube of tubes) {
    const startIdx = vertices.length / 3;
    generateTubeGeometry(tube, segmentsPerTube, ringsPerTube, vertices, normals, indices, edges);
  }

  // Calculate bounds
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (let i = 0; i < vertices.length; i += 3) {
    minX = Math.min(minX, vertices[i]);
    minY = Math.min(minY, vertices[i + 1]);
    minZ = Math.min(minZ, vertices[i + 2]);
    maxX = Math.max(maxX, vertices[i]);
    maxY = Math.max(maxY, vertices[i + 1]);
    maxZ = Math.max(maxZ, vertices[i + 2]);
  }

  return {
    vertices: new Float32Array(vertices),
    normals: new Float32Array(normals),
    indices: new Uint32Array(indices),
    edges: new Uint32Array(edges),
    bounds: {
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    },
    metadata: {
      params,
      vertexCount: vertices.length / 3,
      faceCount: indices.length / 3,
      edgeCount: edges.length / 2,
    },
  };
}

function generateTubeGeometry(
  tube: Tube,
  segments: number,
  rings: number,
  vertices: number[],
  normals: number[],
  indices: number[],
  edges: number[]
): void {
  const { start, end, radius } = tube;
  
  // Calculate tube direction and perpendicular vectors
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dz = end[2] - start[2];
  const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
  
  const dirX = dx / length;
  const dirY = dy / length;
  const dirZ = dz / length;

  // Find perpendicular vectors
  let perpX, perpY, perpZ;
  if (Math.abs(dirY) < 0.9) {
    perpX = 0;
    perpY = 1;
    perpZ = 0;
  } else {
    perpX = 1;
    perpY = 0;
    perpZ = 0;
  }

  // Cross product to get first perpendicular
  let perp1X = perpY * dirZ - perpZ * dirY;
  let perp1Y = perpZ * dirX - perpX * dirZ;
  let perp1Z = perpX * dirY - perpY * dirX;
  const perp1Len = Math.sqrt(perp1X * perp1X + perp1Y * perp1Y + perp1Z * perp1Z);
  perp1X /= perp1Len;
  perp1Y /= perp1Len;
  perp1Z /= perp1Len;

  // Cross product to get second perpendicular
  const perp2X = dirY * perp1Z - dirZ * perp1Y;
  const perp2Y = dirZ * perp1X - dirX * perp1Z;
  const perp2Z = dirX * perp1Y - dirY * perp1X;

  const startIdx = vertices.length / 3;

  // Generate vertices
  for (let ring = 0; ring <= rings; ring++) {
    const t = ring / rings;
    const centerX = start[0] + dx * t;
    const centerY = start[1] + dy * t;
    const centerZ = start[2] + dz * t;

    for (let seg = 0; seg <= segments; seg++) {
      const angle = (seg / segments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const nx = perp1X * cos + perp2X * sin;
      const ny = perp1Y * cos + perp2Y * sin;
      const nz = perp1Z * cos + perp2Z * sin;

      vertices.push(centerX + nx * radius, centerY + ny * radius, centerZ + nz * radius);
      normals.push(nx, ny, nz);
    }
  }

  // Generate indices
  for (let ring = 0; ring < rings; ring++) {
    for (let seg = 0; seg < segments; seg++) {
      const a = startIdx + ring * (segments + 1) + seg;
      const b = a + segments + 1;
      const c = a + 1;
      const d = b + 1;

      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  // Generate edge indices
  for (let seg = 0; seg < segments; seg++) {
    const a = startIdx + seg;
    const b = startIdx + seg + 1;
    edges.push(a, b);

    const c = startIdx + rings * (segments + 1) + seg;
    const d = startIdx + rings * (segments + 1) + seg + 1;
    edges.push(c, d);
  }
}
