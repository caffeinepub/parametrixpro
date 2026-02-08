import { type ParametricChassisModel } from '../model/solid/parametricChassisGenerator';
import { downloadBlob } from './downloadUtils';

export async function exportSTL(model: ParametricChassisModel): Promise<void> {
  if (!model || !model.vertices || !model.indices) {
    throw new Error('Invalid model data for STL export');
  }

  if (model.indices.length === 0) {
    throw new Error('Model has no geometry to export');
  }

  const stlContent = generateSTL(model);
  const blob = new Blob([stlContent], { type: 'application/sla' });
  downloadBlob(blob, 'chassis.stl');
}

export async function exportDXF(model: ParametricChassisModel): Promise<void> {
  if (!model || !model.vertices || !model.edges) {
    throw new Error('Invalid model data for DXF export');
  }

  if (model.edges.length === 0) {
    throw new Error('Model has no edges to export');
  }

  const dxfContent = generateDXF(model);
  const blob = new Blob([dxfContent], { type: 'application/dxf' });
  downloadBlob(blob, 'chassis.dxf');
}

export async function exportSTEP(_model: ParametricChassisModel): Promise<void> {
  throw new Error('STEP export requires a server-side CAD kernel (OpenCASCADE). This format is not available in browser-only mode. Please use STL or DXF instead.');
}

export async function exportIGES(_model: ParametricChassisModel): Promise<void> {
  throw new Error('IGES export requires a server-side CAD kernel (OpenCASCADE). This format is not available in browser-only mode. Please use STL or DXF instead.');
}

function generateSTL(model: ParametricChassisModel): string {
  const { vertices, indices } = model;
  let stl = `solid chassis\n`;

  for (let i = 0; i < indices.length; i += 3) {
    const i1 = indices[i] * 3;
    const i2 = indices[i + 1] * 3;
    const i3 = indices[i + 2] * 3;

    // Validate indices
    if (i1 >= vertices.length || i2 >= vertices.length || i3 >= vertices.length) {
      continue;
    }

    const v1 = [vertices[i1], vertices[i1 + 1], vertices[i1 + 2]];
    const v2 = [vertices[i2], vertices[i2 + 1], vertices[i2 + 2]];
    const v3 = [vertices[i3], vertices[i3 + 1], vertices[i3 + 2]];

    // Validate vertices are finite
    const allFinite = v1.every(isFinite) && v2.every(isFinite) && v3.every(isFinite);
    if (!allFinite) {
      continue;
    }

    // Calculate normal
    const u = [v2[0] - v1[0], v2[1] - v1[1], v2[2] - v1[2]];
    const v = [v3[0] - v1[0], v3[1] - v1[1], v3[2] - v1[2]];
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const len = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    
    if (len === 0 || !isFinite(len)) {
      continue;
    }
    
    n[0] /= len;
    n[1] /= len;
    n[2] /= len;

    stl += `  facet normal ${n[0].toExponential(6)} ${n[1].toExponential(6)} ${n[2].toExponential(6)}\n`;
    stl += `    outer loop\n`;
    stl += `      vertex ${v1[0].toExponential(6)} ${v1[1].toExponential(6)} ${v1[2].toExponential(6)}\n`;
    stl += `      vertex ${v2[0].toExponential(6)} ${v2[1].toExponential(6)} ${v2[2].toExponential(6)}\n`;
    stl += `      vertex ${v3[0].toExponential(6)} ${v3[1].toExponential(6)} ${v3[2].toExponential(6)}\n`;
    stl += `    endloop\n`;
    stl += `  endfacet\n`;
  }

  stl += `endsolid chassis\n`;
  return stl;
}

function generateDXF(model: ParametricChassisModel): string {
  const { vertices, edges } = model;
  
  let dxf = `0\nSECTION\n2\nHEADER\n0\nENDSEC\n`;
  dxf += `0\nSECTION\n2\nENTITIES\n`;

  for (let i = 0; i < edges.length; i += 2) {
    const idx1 = edges[i];
    const idx2 = edges[i + 1];
    
    // Validate indices
    const vertexCount = vertices.length / 3;
    if (idx1 >= vertexCount || idx2 >= vertexCount) {
      continue;
    }

    const i1 = idx1 * 3;
    const i2 = idx2 * 3;

    // Validate coordinates are finite
    const coords = [
      vertices[i1], vertices[i1 + 1], vertices[i1 + 2],
      vertices[i2], vertices[i2 + 1], vertices[i2 + 2]
    ];
    
    if (!coords.every(isFinite)) {
      continue;
    }

    dxf += `0\nLINE\n`;
    dxf += `8\n0\n`;
    dxf += `10\n${vertices[i1]}\n`;
    dxf += `20\n${vertices[i1 + 1]}\n`;
    dxf += `30\n${vertices[i1 + 2]}\n`;
    dxf += `11\n${vertices[i2]}\n`;
    dxf += `21\n${vertices[i2 + 1]}\n`;
    dxf += `31\n${vertices[i2 + 2]}\n`;
  }

  dxf += `0\nENDSEC\n0\nEOF\n`;
  return dxf;
}
