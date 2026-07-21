import React, { useEffect, useState } from "react";

interface SkeletonVisualizerProps {
  shiveringLevel: number;
  smartphoneDetected: boolean;
  skeletonMovement: string;
  isSimulating?: boolean;
}

export default function SkeletonVisualizer({
  shiveringLevel,
  smartphoneDetected,
  skeletonMovement,
  isSimulating = false,
}: SkeletonVisualizerProps) {
  const [shiverOffset, setShiverOffset] = useState({ x: 0, y: 0 });
  const [breathScale, setBreathScale] = useState(0);

  // Shivering vibration simulation
  useEffect(() => {
    if (shiveringLevel === 0) {
      setShiverOffset({ x: 0, y: 0 });
      return;
    }

    const interval = setInterval(() => {
      // Scale vibration amplitude with shivering level
      const amp = Math.min(4, shiveringLevel / 12);
      const dx = (Math.random() - 0.5) * amp;
      const dy = (Math.random() - 0.5) * amp;
      setShiverOffset({ x: dx, y: dy });
    }, 45);

    return () => clearInterval(interval);
  }, [shiveringLevel]);

  // Breathing motion for general chest rise and fall
  useEffect(() => {
    let t = 0;
    const interval = setInterval(() => {
      t += 0.05;
      // Gentle sine-wave breathing
      setBreathScale(Math.sin(t) * 1.8);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Determine pose coords depending on state
  // Coordinate bounds: 400x250
  const isFallRisk = skeletonMovement.includes("낙상") || skeletonMovement.includes("이탈");
  const isAnxious = skeletonMovement.includes("안절부절") || skeletonMovement.includes("뒤척임");

  // Base positions
  let head = { x: 100, y: 80 };
  let neck = { x: 120, y: 95 };
  let lShoulder = { x: 120, y: 110 };
  let rShoulder = { x: 125, y: 85 };
  let lElbow = { x: 160, y: 120 };
  let rElbow = { x: 155, y: 75 };
  let lWrist = { x: 200, y: 115 };
  let rWrist = { x: 195, y: 80 };
  let lHip = { x: 220, y: 120 };
  let rHip = { x: 225, y: 90 };
  let lKnee = { x: 280, y: 130 };
  let rKnee = { x: 285, y: 95 };
  let lAnkle = { x: 340, y: 125 };
  let rAnkle = { x: 345, y: 95 };

  // Adjust coordinates based on posture
  if (smartphoneDetected) {
    // Arms bent toward head/chest to hold phone
    lElbow = { x: 140, y: 115 };
    rElbow = { x: 135, y: 75 };
    lWrist = { x: 110, y: 100 }; // wrist near chin
    rWrist = { x: 105, y: 90 };  // wrist near chin
    head.y += 4; // tilt slightly forward
    head.x += 4;
  } else if (isFallRisk) {
    // Tilted forward, sitting up on bed edge, legs dangling
    head = { x: 160, y: 50 };
    neck = { x: 175, y: 70 };
    lShoulder = { x: 175, y: 85 };
    rShoulder = { x: 180, y: 60 };
    lElbow = { x: 200, y: 105 };
    rElbow = { x: 195, y: 55 };
    lWrist = { x: 220, y: 110 };
    rWrist = { x: 210, y: 60 };
    lHip = { x: 240, y: 140 };
    rHip = { x: 245, y: 110 };
    lKnee = { x: 260, y: 190 }; // dangling legs
    rKnee = { x: 265, y: 165 };
    lAnkle = { x: 265, y: 235 };
    rAnkle = { x: 270, y: 210 };
  } else if (isAnxious) {
    // Toss and turn, slightly asymmetrical limbs, elevated knees
    head = { x: 102, y: 85 };
    lElbow = { x: 155, y: 130 };
    rElbow = { x: 140, y: 65 };
    lWrist = { x: 185, y: 140 };
    rWrist = { x: 170, y: 60 };
    lKnee = { x: 270, y: 115 }; // raised knee
    lAnkle = { x: 320, y: 135 };
  }

  // Apply shivering offset to all coordinates
  const applyOffset = (pt: { x: number; y: number }, applyBreath = false) => {
    let dy = shiverOffset.y;
    if (applyBreath) {
      dy += breathScale;
    }
    return {
      x: pt.x + shiverOffset.x,
      y: pt.y + dy,
    };
  };

  const oHead = applyOffset(head);
  const oNeck = applyOffset(neck);
  const oLShoulder = applyOffset(lShoulder, true);
  const oRShoulder = applyOffset(rShoulder, true);
  const oLElbow = applyOffset(lElbow);
  const oRElbow = applyOffset(rElbow);
  const oLWrist = applyOffset(lWrist);
  const oRWrist = applyOffset(rWrist);
  const oLHip = applyOffset(lHip);
  const oRHip = applyOffset(rHip);
  const oLKnee = applyOffset(lKnee);
  const oRKnee = applyOffset(rKnee);
  const oLAnkle = applyOffset(lAnkle);
  const oRAnkle = applyOffset(rAnkle);

  // Compute bounding box for joints to show YOLO-style box
  const joints = [oHead, oLShoulder, oRShoulder, oLElbow, oRElbow, oLWrist, oRWrist, oLHip, oRHip, oLKnee, oRKnee, oLAnkle, oRAnkle];
  const xs = joints.map((j) => j.x);
  const ys = joints.map((j) => j.y);
  const minX = Math.min(...xs) - 15;
  const maxX = Math.max(...xs) + 15;
  const minY = Math.min(...ys) - 15;
  const maxY = Math.max(...ys) + 15;

  return (
    <div className="relative w-full aspect-[16/10] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-inner">
      {/* HUD Header overlay */}
      <div className="absolute top-2 left-3 flex items-center gap-1.5 z-10">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-mono text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
          YOLOv8 Pose Skeleton Stream (Privacy-Safe)
        </span>
      </div>

      {/* Sensor Indicators */}
      <div className="absolute top-2 right-3 font-mono text-[10px] flex gap-2 z-10 text-right">
        {shiveringLevel > 15 && (
          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse">
            SHIVERING {shiveringLevel}%
          </span>
        )}
        {smartphoneDetected && (
          <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse">
            SMARTPHONE
          </span>
        )}
      </div>

      {/* SVG Canvas */}
      <svg className="w-full h-full" viewBox="0 0 400 250">
        {/* Draw Medical Bed Recliner Backing */}
        <path
          d={
            isFallRisk
              ? "M 100 190 L 250 160 L 250 240 Z" // Bed raised, client on side
              : "M 50 120 L 150 110 L 280 120 L 380 120"
          }
          stroke="#1e293b"
          strokeWidth="3"
          strokeDasharray="4 4"
          fill="none"
        />

        {/* Drawn Skeleton Connection Lines */}
        <g stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
          {/* Head to Neck */}
          <line x1={oHead.x} y1={oHead.y} x2={oNeck.x} y2={oNeck.y} stroke="#14b8a6" />

          {/* Shoulders */}
          <line x1={oLShoulder.x} y1={oLShoulder.y} x2={oRShoulder.x} y2={oRShoulder.y} />

          {/* Torso Links */}
          <line x1={oLShoulder.x} y1={oLShoulder.y} x2={oLHip.x} y2={oLHip.y} />
          <line x1={oRShoulder.x} y1={oRShoulder.y} x2={oRHip.x} y2={oRHip.y} />
          <line x1={oLHip.x} y1={oLHip.y} x2={oRHip.x} y2={oRHip.y} />

          {/* Left Arm */}
          <line x1={oLShoulder.x} y1={oLShoulder.y} x2={oLElbow.x} y2={oLElbow.y} stroke="#3b82f6" />
          <line x1={oLElbow.x} y1={oLElbow.y} x2={oLWrist.x} y2={oLWrist.y} stroke="#3b82f6" />

          {/* Right Arm */}
          <line x1={oRShoulder.x} y1={oRShoulder.y} x2={oRElbow.x} y2={oRElbow.y} stroke="#3b82f6" />
          <line x1={oRElbow.x} y1={oRElbow.y} x2={oRWrist.x} y2={oRWrist.y} stroke="#3b82f6" />

          {/* Left Leg */}
          <line x1={oLHip.x} y1={oLHip.y} x2={oLKnee.x} y2={oLKnee.y} stroke="#10b981" />
          <line x1={oLKnee.x} y1={oLKnee.y} x2={oLAnkle.x} y2={oLAnkle.y} stroke="#10b981" />

          {/* Right Leg */}
          <line x1={oRHip.x} y1={oRHip.y} x2={oRKnee.x} y2={oRKnee.y} stroke="#10b981" />
          <line x1={oRKnee.x} y1={oRKnee.y} x2={oRAnkle.x} y2={oRAnkle.y} stroke="#10b981" />
        </g>

        {/* Joint Keypoint Markers */}
        <g fill="#10b981">
          {/* Head */}
          <circle cx={oHead.x} cy={oHead.y} r="8" fill="#3b82f6" stroke="#fff" strokeWidth="1" />
          {/* Eyes/Ears keypoints */}
          <circle cx={oHead.x - 3} cy={oHead.y - 2} r="2.5" fill="#60a5fa" />
          <circle cx={oHead.x + 3} cy={oHead.y - 2} r="2.5" fill="#60a5fa" />

          {/* Body Joints */}
          {joints.slice(1).map((j, idx) => (
            <circle
              key={idx}
              cx={j.x}
              cy={j.y}
              r="4.5"
              fill={idx < 6 ? "#60a5fa" : "#34d399"}
              stroke="#0f172a"
              strokeWidth="1"
            />
          ))}
        </g>

        {/* Smartphone visualizer overlay (glowing blue light) */}
        {smartphoneDetected && (
          <g>
            {/* Draw phone body */}
            <rect
              x={(oLWrist.x + oRWrist.x) / 2 - 5}
              y={(oLWrist.y + oRWrist.y) / 2 - 10}
              width="10"
              height="16"
              rx="1.5"
              fill="#0284c7"
              transform={`rotate(-20, ${(oLWrist.x + oRWrist.x) / 2}, ${(oLWrist.y + oRWrist.y) / 2})`}
            />
            {/* Glowing halo */}
            <circle
              cx={(oLWrist.x + oRWrist.x) / 2}
              cy={(oLWrist.y + oRWrist.y) / 2}
              r="12"
              fill="#06b6d4"
              opacity="0.35"
              className="animate-pulse"
            />
            {/* Directing blue screen beams towards eyes */}
            <path
              d={`M ${(oLWrist.x + oRWrist.x) / 2} ${(oLWrist.y + oRWrist.y) / 2} L ${oHead.x - 4} ${oHead.y + 4} L ${oHead.x + 4} ${oHead.y + 4} Z`}
              fill="url(#screenGlow)"
              opacity="0.25"
            />
          </g>
        )}

        {/* YOLO object detection boundary box */}
        <g stroke={isFallRisk ? "#f43f5e" : "#0ea5e9"} strokeWidth="1.2" fill="none" strokeDasharray="3 3">
          <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY} rx="3" />
          {/* Label text */}
          <path
            d={`M ${minX} ${minY} h 70 v 12 h -70 Z`}
            fill={isFallRisk ? "#f43f5e" : "#0ea5e9"}
            opacity="0.8"
          />
          <text
            x={minX + 4}
            y={minY + 9}
            fill="#fff"
            fontFamily="monospace"
            fontSize="7.5"
            fontWeight="bold"
          >
            {isFallRisk ? "WARN: FALL_RISK" : "PATIENT_01_OK"}
          </text>
        </g>

        {/* Ambient Room Lighting simulation halo around bed */}
        <defs>
          <linearGradient id="screenGlow" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Simulated Video scanline overlay */}
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-transparent to-black/10 opacity-60 mix-blend-overlay" />
      <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-slate-100/10 animate-scanline pointer-events-none" />

      {/* Real-time Skeleton state HUD footer */}
      <div className="absolute bottom-2 left-3 right-3 flex justify-between items-center bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800">
        <span className="font-mono text-[9px] text-slate-400">
          POSE ID: <strong className="text-emerald-400">Y-POSE_PET_920</strong>
        </span>
        <span className="font-sans text-[10px] text-slate-200 truncate">
          감지동작: <strong>{skeletonMovement}</strong>
        </span>
      </div>
    </div>
  );
}
