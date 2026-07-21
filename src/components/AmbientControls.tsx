import React from "react";
import { Lightbulb, Thermometer, Volume2, Play, Square, RefreshCw } from "lucide-react";
import { ActuatorState } from "../types";

interface AmbientControlsProps {
  actuator: ActuatorState;
  onToggleAudio: () => void;
  isLoading?: boolean;
}

export default function AmbientControls({
  actuator,
  onToggleAudio,
  isLoading = false,
}: AmbientControlsProps) {
  const { cctK, luxPercent, tempCelsius, ambientAudioGuide, audioPlaying } = actuator;

  // Convert Color Temperature (Kelvin) to simple hex color
  // Kelvin range: 2500K (very warm warm-white) to 5000K (clinical pure white)
  const getCctColor = (k: number) => {
    if (k <= 2700) return "rgba(251, 191, 36, 1)"; // golden amber
    if (k <= 3000) return "rgba(245, 158, 11, 0.9)"; // warm gold
    if (k <= 4000) return "rgba(254, 243, 199, 0.85)"; // soft white
    return "rgba(219, 234, 254, 0.9)"; // ice blue white
  };

  const lightColor = getCctColor(cctK);

  // Play Korean voice guidance using Web Speech API (TTS) when audioPlaying is true
  React.useEffect(() => {
    if (audioPlaying && ambientAudioGuide && typeof window !== "undefined" && window.speechSynthesis) {
      // Cancel any ongoing speech first
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(ambientAudioGuide);
      utterance.lang = "ko-KR";
      utterance.rate = 0.95; // Slightly slower for warm and gentle guidance
      utterance.pitch = 1.0;
      
      // Try to select a Korean voice
      const voices = window.speechSynthesis.getVoices();
      const koVoice = voices.find(v => v.lang.includes("ko") || v.lang === "ko-KR");
      if (koVoice) {
        utterance.voice = koVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    } else if (!audioPlaying && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioPlaying, ambientAudioGuide]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-5">
      <div className="flex justify-between items-center pb-3 border-b border-slate-800">
        <h3 className="font-bold text-xs text-slate-200 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
          무자각 환경 제어 상태 (Ambient Care Actuators)
        </h3>
        <span className="text-[10px] bg-blue-950/40 text-blue-400 font-mono px-2 py-0.5 rounded-full border border-blue-900/30">
          MQTT PROTOCOL STATUS: ACTIVE
        </span>
      </div>

      {/* Grid of Actuators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Lighting Actuator */}
        <div className="border border-slate-800 rounded-xl p-4 bg-slate-850 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider font-mono">
              앰비언트 스마트 조명
            </span>
            <Lightbulb
              size={18}
              className="text-slate-400"
              style={{
                color: lightColor,
                filter: `drop-shadow(0 0 ${luxPercent / 6}px ${lightColor})`,
              }}
            />
          </div>

          <div className="my-4 text-center">
            <div className="text-2xl font-bold font-mono text-slate-150">
              {cctK} <span className="text-xs font-normal text-slate-400">K</span>
            </div>
            <div className="text-[10.5px] text-slate-400 font-mono mt-1">
              밝기 조도: {luxPercent}% (강도 조절)
            </div>
          </div>

          {/* Graphical visualization of lighting brightness/warmth */}
          <div className="h-6 w-full rounded-lg relative overflow-hidden bg-slate-900">
            <div
              className="absolute inset-y-0 left-0 transition-all duration-500"
              style={{
                width: `${luxPercent}%`,
                background: `linear-gradient(90deg, rgba(251,191,36,0.3) 0%, ${lightColor} 100%)`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2 text-[9px] font-semibold text-slate-300 pointer-events-none">
              <span>Warm (2500K)</span>
              <span>Cool (5000K)</span>
            </div>
          </div>
        </div>

        {/* 2. HVAC (Climate Control) */}
        <div className="border border-slate-800 rounded-xl p-4 bg-slate-850 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider font-mono">
              지능형 항온 항습 제어
            </span>
            <Thermometer
              size={18}
              className={tempCelsius >= 24.5 ? "text-rose-500 animate-bounce" : "text-sky-400"}
            />
          </div>

          <div className="my-4 text-center">
            <div className="text-2xl font-bold font-mono text-slate-150">
              {tempCelsius.toFixed(1)}{" "}
              <span className="text-xs font-normal text-slate-400">°C</span>
            </div>
            <div className="text-[10.5px] text-slate-400 font-mono mt-1">
              상태: {tempCelsius >= 24.5 ? "온열 대류 히팅 작동 중" : "정상 보온 유지 중"}
            </div>
          </div>

          {/* Animated heatwaves or cooling waves representation */}
          <div className="h-6 w-full rounded-lg bg-slate-900 flex items-center justify-center overflow-hidden relative">
            {tempCelsius >= 24.5 ? (
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-3 bg-rose-500/80 rounded-full animate-pulse"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            ) : (
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-3 bg-sky-400/60 rounded-full"
                  />
                ))}
              </div>
            )}
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-semibold text-slate-300 pointer-events-none uppercase">
              {tempCelsius >= 24.5 ? "BAT 수축 방지 온풍" : "기본 냉난방 균형"}
            </span>
          </div>
        </div>

        {/* 3. Targeted Speaker Guidance */}
        <div className="border border-slate-800 rounded-xl p-4 bg-slate-850 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider font-mono">
              비접촉 지향성 사운드
            </span>
            <Volume2
              size={18}
              className={audioPlaying ? "text-emerald-400 animate-pulse" : "text-slate-500"}
            />
          </div>

          <div className="my-3 text-center">
            {audioPlaying ? (
              <div className="flex justify-center items-center gap-1 h-8">
                {[...Array(8)].map((_, i) => (
                  <span
                    key={i}
                    className="w-1 bg-emerald-500 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 20 + 8}px`,
                      animation: `wave 1s ease-in-out infinite alternate`,
                      animationDelay: `${i * 100}ms`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-xs font-mono text-slate-500 flex justify-center items-center h-8">
                스피커 유휴 상태 (Muted)
              </div>
            )}
          </div>

          <button
            onClick={onToggleAudio}
            disabled={!ambientAudioGuide}
            className={`w-full py-1.5 px-3 rounded-lg text-[10.5px] font-semibold font-mono flex items-center justify-center gap-1.5 transition-all ${
              !ambientAudioGuide
                ? "bg-slate-800 text-slate-600 cursor-not-allowed"
                : audioPlaying
                ? "bg-slate-700 text-white hover:bg-slate-600"
                : "bg-emerald-950/60 text-emerald-400 border border-emerald-800 hover:bg-emerald-900/50"
            }`}
          >
            {audioPlaying ? (
              <>
                <Square size={10} fill="currentColor" /> MUTE ANNOUNCEMENT
              </>
            ) : (
              <>
                <Play size={10} fill="currentColor" /> ADAPTIVE AUDIO PLAY
              </>
            )}
          </button>
        </div>
      </div>

      {/* Target Audio announcement script box */}
      {ambientAudioGuide ? (
        <div className="bg-blue-950/40 border border-blue-900/30 rounded-xl p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 mb-1.5">
            <Volume2 size={13} />
            지향성 가이드 방송 대기 스크립트:
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
            &ldquo;{ambientAudioGuide}&rdquo;
          </p>
        </div>
      ) : (
        <div className="text-center py-2.5 text-xs text-slate-500 italic bg-slate-850 border border-dashed border-slate-800 rounded-xl font-sans">
          환자가 안정 수칙을 모범적으로 지키고 있어 맞춤 안내 방송이 유휴(Mute) 상태입니다.
        </div>
      )}

      {/* Adding custom keyframe animation directly inside JSX */}
      <style>{`
        @keyframes wave {
          0% { transform: scaleY(0.4); }
          100% { transform: scaleY(1.3); }
        }
      `}</style>
    </div>
  );
}
