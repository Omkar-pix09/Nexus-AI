import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { Edge3D, Node3D } from "./types";
import InstancedConstellation from "./InstancedConstellation";
import ConstellationLabels from "./ConstellationLabels";
import CameraFlyController from "./CameraFlyController";
import PerformanceMonitor from "./PerformanceMonitor";

const AtlasEdges: React.FC<{ edges: Edge3D[] }> = ({ edges }) => {
  const geometry = useMemo(() => {
    const coords: number[] = [];
    const colors: number[] = [];
    const colRequired = new THREE.Color("#C4BCAE");
    const colEvidence = new THREE.Color("#2743D6");
    const colPrereq = new THREE.Color("#DDD7CA");
    const colTask = new THREE.Color("#4A4942");

    for (const e of edges) {
      if (!e.sourceNode || !e.targetNode) continue;
      coords.push(
        e.sourceNode.x, e.sourceNode.y, e.sourceNode.z,
        e.targetNode.x, e.targetNode.y, e.targetNode.z,
      );
      const c =
        e.type === "evidences"
          ? colEvidence
          : e.type === "required"
            ? colRequired
            : e.type === "improves"
              ? colTask
              : colPrereq;
      colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, [edges]);

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <lineSegments geometry={geometry} material={material} />;
};

interface ConstellationSceneProps {
  nodes: Node3D[];
  edges: Edge3D[];
  timeMorph: number;
  hoveredId: string | null;
  selectedNode: Node3D | null;
  onHover: (id: string | null) => void;
  onSelect: (node: Node3D) => void;
  reducedMotion: boolean;
  onFpsUpdate?: (fps: number) => void;
  onLowFpsTrigger?: (fps: number) => void;
  onFirstFrameReady?: () => void;
}

export const ConstellationScene: React.FC<ConstellationSceneProps> = ({
  nodes,
  edges,
  timeMorph,
  hoveredId,
  selectedNode,
  onHover,
  onSelect,
  reducedMotion,
  onFpsUpdate,
  onLowFpsTrigger,
  onFirstFrameReady,
}) => {
  const [cameraDistance, setCameraDistance] = useState(36);

  return (
    <Canvas
      camera={{ position: [0, 0, 36], fov: 48, near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={() => onFirstFrameReady?.()}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      {/* Warm paper daylight backdrop */}
      <color attach="background" args={["#F7F4EE"]} />
      <fogExp2 attach="fog" args={["#F7F4EE", 0.015]} />

      <ambientLight intensity={0.95} />
      <directionalLight position={[14, 18, 12]} intensity={0.85} color="#FFFDF9" />
      <directionalLight position={[-12, -10, -8]} intensity={0.35} color="#E9EEFC" />

      <Suspense fallback={null}>
        <AtlasEdges edges={edges} />
        <InstancedConstellation
          nodes={nodes}
          timeMorph={timeMorph}
          hoveredId={hoveredId}
          selectedId={selectedNode?.id ?? null}
          onHover={onHover}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
        />
        <ConstellationLabels
          nodes={nodes}
          hoveredId={hoveredId}
          selectedId={selectedNode?.id ?? null}
          cameraDistance={cameraDistance}
        />
        <CameraFlyController
          selectedNode={selectedNode}
          reducedMotion={reducedMotion}
          onDistanceChange={setCameraDistance}
        />
        <PerformanceMonitor onFpsUpdate={onFpsUpdate} onLowFpsTrigger={onLowFpsTrigger} />
      </Suspense>
    </Canvas>
  );
};

export default ConstellationScene;
