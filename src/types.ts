export interface Patient {
  name: string;
  age: number;
  gender: "M" | "F";
  patientId: string;
  examType: "torso" | "brain" | "heart";
  injectionTime: string; // HH:MM
  elapsedTime: number; // minutes since injection (target: 60)
  doseMbq: number; // FDG dose injected (e.g., 370 MBq)
}

export interface ActuatorState {
  cctK: number; // Color Temperature (2500K - 5000K)
  luxPercent: number; // Light intensity (5% - 100%)
  tempCelsius: number; // Heater temperature (20 - 26°C)
  ambientAudioGuide: string; // Active audio instruction
  audioPlaying: boolean;
}

export interface Telemetry {
  shiveringLevel: number; // 0 - 100
  smartphoneDetected: boolean;
  skeletonMovement: string; // e.g. "편안히 휴식 중", "뒤척임 발생", "스마트폰 소지", "침대 이탈 감지"
  pulseRate: number; // simulated BPM
}

export interface Room {
  id: string; // Room ID, e.g., "Room 101"
  patient: Patient | null;
  actuator: ActuatorState;
  telemetry: Telemetry;
  stabilityScore: number; // 0 - 100
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  analysisResult?: {
    source: string;
    analysis: string;
    clinicalAction: string;
    timestamp: string;
  };
}

export interface EventLog {
  id: string;
  timestamp: string;
  roomId: string;
  patientName: string;
  type: "INFO" | "WARNING" | "CRITICAL";
  message: string;
}

export interface SimulationScenario {
  id: string;
  title: string;
  description: string;
  patient: Patient;
  telemetry: Telemetry;
  cctK: number;
  luxPercent: number;
  tempCelsius: number;
}

export interface ValidationReport {
  id: string;
  scenarioTitle: string;
  examType: string;
  conformance: string;
  score: number;
  adjustments: { type: string; before: string; after: string }[];
  comment: string;
}
