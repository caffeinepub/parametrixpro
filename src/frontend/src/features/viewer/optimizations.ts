export interface ViewerOptimizations {
  enableFrustumCulling: boolean;
  lodEnabled: boolean;
  lodDistances: number[];
}

export const DEFAULT_OPTIMIZATIONS: ViewerOptimizations = {
  enableFrustumCulling: true,
  lodEnabled: true,
  lodDistances: [1000, 3000, 6000],
};

export function applyLOD(distance: number, opts: ViewerOptimizations): number {
  if (!opts.lodEnabled) return 0;

  for (let i = 0; i < opts.lodDistances.length; i++) {
    if (distance < opts.lodDistances[i]) {
      return i;
    }
  }

  return opts.lodDistances.length;
}
