export type KeypointName =
  | 'nose'
  | 'left_shoulder'
  | 'right_shoulder'
  | 'left_elbow'
  | 'right_elbow'
  | 'left_wrist'
  | 'right_wrist'
  | 'left_hip'
  | 'right_hip'
  | 'left_knee'
  | 'right_knee'
  | 'left_ankle'
  | 'right_ankle';

export interface Keypoint {
  x: number;
  y: number;
  visibility: number;
}

export type Keypoints = Record<KeypointName, Keypoint>;

export type PoseConfidence = 'high' | 'medium' | 'low';

export interface JointAngleTarget {
  /** Human-readable check name, e.g. "Elbow alignment" */
  label: string;
  /** Three keypoints [A, Vertex, C] */
  joints: [KeypointName, KeypointName, KeypointName];
  minAngle: number;
  maxAngle: number;
}

export interface PoseTargetDefinition {
  skillId: string;
  level: number;
  title: string;
  holdSeconds: number;
  confidence: PoseConfidence;
  disabledReason?: string;
  targets: JointAngleTarget[];
}

export interface PoseFrame {
  timestampMs: number;
  keypoints: Keypoints | null;
}

export interface PoseHoldEvaluation {
  passed: boolean;
  heldSeconds: number;
  inTarget: boolean;
  reason: string;
  measuredAngles: Record<string, number>;
}
