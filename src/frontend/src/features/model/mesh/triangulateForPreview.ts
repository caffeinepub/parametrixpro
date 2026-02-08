import { type ParametricChassisModel } from '../solid/parametricChassisGenerator';

export interface PreviewBuffers {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  edges: Uint32Array;
}

export function triangulateForPreview(model: ParametricChassisModel): PreviewBuffers {
  // Model is already triangulated, just return the buffers
  return {
    positions: model.vertices,
    normals: model.normals,
    indices: model.indices,
    edges: model.edges,
  };
}
