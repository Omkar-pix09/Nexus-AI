export type NodeType = "goal" | "skill" | "evidence" | "task";

export interface RealEvidenceItem {
  doc_id: string;
  doc_name: string;
  mentions: number;
  snippet: string;
}

export interface Node3D {
  id: string;
  type: NodeType;
  label: string;
  level: number;
  evidence_level?: number;
  bonus?: number;
  levelAfterPlan: number;
  level_after_7d?: number;
  level_after_30d?: number;
  hours_7d?: number;
  hours_30d?: number;
  weight: number;
  gap?: boolean;
  group?: string;
  evidence_count?: number;
  source?: string;
  formula?: string;
  prereqs?: string[];
  evidenceItems: RealEvidenceItem[];
  x: number;
  y: number;
  z: number;
}

export interface Edge3D {
  source: string;
  target: string;
  type: "required" | "prerequisite" | "evidences" | "improves";
  weight: number;
  sourceNode?: Node3D;
  targetNode?: Node3D;
}

export interface GraphData3D {
  target: string;
  target_name: string;
  nodes: Node3D[];
  edges: Edge3D[];
  gaps: string[];
  coverage_now?: number;
  coverage_after_7d?: number;
  coverage_after_30d?: number;
  projection_source?: string;
}

export type N = Node3D;
