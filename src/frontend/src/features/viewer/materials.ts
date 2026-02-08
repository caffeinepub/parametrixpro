import * as THREE from 'three';

export const CAD_MATERIALS = {
  steel: new THREE.MeshStandardMaterial({
    color: '#8a8a8a',
    metalness: 0.8,
    roughness: 0.3,
  }),
  aluminum: new THREE.MeshStandardMaterial({
    color: '#b8b8b8',
    metalness: 0.7,
    roughness: 0.4,
  }),
  carbonFiber: new THREE.MeshStandardMaterial({
    color: '#1a1a1a',
    metalness: 0.3,
    roughness: 0.6,
  }),
  titanium: new THREE.MeshStandardMaterial({
    color: '#9a9a9a',
    metalness: 0.75,
    roughness: 0.35,
  }),
};

export function getMaterialForType(material: string): THREE.MeshStandardMaterial {
  switch (material) {
    case 'steel':
      return CAD_MATERIALS.steel;
    case 'aluminum':
      return CAD_MATERIALS.aluminum;
    case 'carbon-fiber':
      return CAD_MATERIALS.carbonFiber;
    case 'titanium':
      return CAD_MATERIALS.titanium;
    default:
      return CAD_MATERIALS.steel;
  }
}
