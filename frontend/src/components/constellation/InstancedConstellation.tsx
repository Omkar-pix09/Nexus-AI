import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Node3D } from "./types";

interface InstancedConstellationProps {
  nodes: Node3D[];
  timeMorph: number; // 0 = now, 1 = 30-day calculated projection
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (node: Node3D) => void;
  reducedMotion: boolean;
}

const tempMatrix = new THREE.Matrix4();
const tempColor = new THREE.Color();
const tempVec = new THREE.Vector3();

export const InstancedConstellation: React.FC<InstancedConstellationProps> = ({
  nodes,
  timeMorph,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  reducedMotion,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 24, 24), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.48,
        metalness: 0.04,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const currentLevel = n.level + (n.levelAfterPlan - n.level) * timeMorph;

      let baseSize = 0.52;
      if (n.type === "goal") baseSize = 1.55;
      else if (n.type === "skill") baseSize = 0.48 + currentLevel * 0.85;
      else if (n.type === "evidence") baseSize = 0.42;
      else baseSize = 0.38;

      if (n.id === hoveredId || n.id === selectedId) baseSize *= 1.28;
      if (n.gap && !reducedMotion) baseSize *= 1 + 0.06 * Math.sin(t * 2.5 + i);

      tempVec.set(n.x, n.y, n.z);
      tempMatrix.makeScale(baseSize, baseSize, baseSize);
      tempMatrix.setPosition(tempVec);
      mesh.setMatrixAt(i, tempMatrix);

      if (n.type === "goal") tempColor.set("#1A1A17"); // Ink
      else if (n.gap) tempColor.set("#B23A32"); // Muted red (gaps only)
      else if (n.type === "evidence") tempColor.set("#646158"); // Muted graphite
      else if (n.type === "task") tempColor.set("#4A4942"); // Secondary ink
      else tempColor.set("#2743D6"); // Cobalt

      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined && nodes[e.instanceId]) onSelect(nodes[e.instanceId]);
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined && nodes[e.instanceId]) onHover(nodes[e.instanceId].id);
  };

  return (
    <instancedMesh
      key={nodes.length}
      ref={meshRef}
      args={[geometry, material, Math.max(1, nodes.length)]}
      onClick={handleClick}
      onPointerOver={handleOver}
      onPointerOut={() => onHover(null)}
    />
  );
};

export default InstancedConstellation;
