import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { type ModelState } from '../model/useParametricChassisModel';
import { triangulateForPreview } from '../model/mesh/triangulateForPreview';

interface ChassisViewer3DProps {
  modelState: ModelState;
  resetTrigger: number;
}

export function ChassisViewer3D({ modelState, resetTrigger }: ChassisViewer3DProps) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetTrigger]);

  return (
    <div className="w-full h-full bg-background">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[3000, 2000, 3000]} fov={50} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.05}
          minDistance={500}
          maxDistance={10000}
        />
        
        <Environment preset="studio" />
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <directionalLight position={[-10, -10, -5]} intensity={0.3} />

        {modelState.model && <ChassisModel modelState={modelState} />}
        
        <gridHelper args={[10000, 50, '#444444', '#222222']} />
      </Canvas>
    </div>
  );
}

function ChassisModel({ modelState }: { modelState: ModelState }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);

  useEffect(() => {
    if (!modelState.model) return;

    const buffers = triangulateForPreview(modelState.model);
    
    if (meshRef.current) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(buffers.normals, 3));
      geometry.setIndex(new THREE.BufferAttribute(buffers.indices, 1));
      geometry.computeBoundingSphere();
      
      meshRef.current.geometry.dispose();
      meshRef.current.geometry = geometry;
    }

    if (edgesRef.current) {
      const edgeGeometry = new THREE.BufferGeometry();
      const edgePositions = new Float32Array(buffers.edges.length * 3);
      
      for (let i = 0; i < buffers.edges.length; i++) {
        const idx = buffers.edges[i];
        edgePositions[i * 3] = buffers.positions[idx * 3];
        edgePositions[i * 3 + 1] = buffers.positions[idx * 3 + 1];
        edgePositions[i * 3 + 2] = buffers.positions[idx * 3 + 2];
      }
      
      edgeGeometry.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
      
      edgesRef.current.geometry.dispose();
      edgesRef.current.geometry = edgeGeometry;
    }
  }, [modelState.model]);

  return (
    <group>
      <mesh ref={meshRef} castShadow receiveShadow>
        <bufferGeometry />
        <meshStandardMaterial
          color="#8a8a8a"
          metalness={0.7}
          roughness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments ref={edgesRef}>
        <bufferGeometry />
        <lineBasicMaterial color="#000000" linewidth={1} />
      </lineSegments>
    </group>
  );
}
