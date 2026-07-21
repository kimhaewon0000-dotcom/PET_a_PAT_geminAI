import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Heart,
  Brain,
  Sliders,
  Settings,
  Volume2,
  BookOpen,
  User,
  Clock,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Zap,
  Info,
  Smartphone,
  Flame,
  ShieldCheck,
  Bot,
  Trash2,
  UserPlus,
} from "lucide-react";

import { Room, EventLog } from "./types";
import { INITIAL_ROOMS } from "./data";
import SkeletonVisualizer from "./components/SkeletonVisualizer";
import AmbientControls from "./components/AmbientControls";
import VideoAnalyzer from "./components/VideoAnalyzer";

export default function App() {
  // State of all stabilizing rooms
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("안정실 101");
  const [isAddingPatient, setIsAddingPatient] = useState(false);

  // Patient management states
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formAge, setFormAge] = useState<number>(55);
  const [formGender, setFormGender] = useState<"M" | "F">("M");
  const [formExamType, setFormExamType] = useState<"torso" | "brain" | "heart">("torso");
  const [formDose, setFormDose] = useState<number>(370);
  const [formInjectionTime, setFormInjectionTime] = useState<string>("08:00");

  const handleDischargePatient = (roomId: string) => {
    const roomToClear = rooms.find((r) => r.id === roomId);
    if (!roomToClear || !roomToClear.patient) return;

    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          patient: null,
          stabilityScore: 100, // resets to 100 on empty
          riskLevel: "LOW",
          analysisResult: undefined,
          telemetry: {
            shiveringLevel: 0,
            smartphoneDetected: false,
            skeletonMovement: "대기실 청소 완료 & 진입 대기",
            pulseRate: 70,
          },
          actuator: {
            cctK: 3000,
            luxPercent: 20,
            tempCelsius: 24.5,
            ambientAudioGuide: "",
            audioPlaying: false,
          },
        };
      })
    );

    // Log the discharge
    const newLog: EventLog = {
      id: `discharge-log-${Date.now()}`,
      timestamp: new Date().toTimeString().split(" ")[0],
      roomId: roomId,
      patientName: roomToClear.patient.name,
      type: "INFO",
      message: `${roomToClear.patient.name} 환자 정상 퇴실 (검사 대기 완료 및 격리 해제)`,
    };
    setLogs((prev) => [newLog, ...prev]);
  };
  const [logs, setLogs] = useState<EventLog[]>([
    {
      id: "log-1",
      timestamp: "07:54:12",
      roomId: "안정실 102",
      patientName: "이지민",
      type: "CRITICAL",
      message: "스마트폰 사용 감지: 뇌 시각 및 운동 피질 FDG 흡수 방해 위험 높음",
    },
    {
      id: "log-2",
      timestamp: "07:52:05",
      roomId: "안정실 101",
      patientName: "홍길동",
      type: "WARNING",
      message: "미세 떨림(Shivering) 감지: 갈색지방(BAT) 이상 섭취 유발 가능성",
    },
    {
      id: "log-3",
      timestamp: "07:45:00",
      roomId: "안정실 103",
      patientName: "김영수",
      type: "CRITICAL",
      message: "상체 이탈 시도 포착: 낙상 위험 및 전신 대사 촉진에 의한 품질 저하 우려",
    },
    {
      id: "log-4",
      timestamp: "07:40:11",
      roomId: "안정실 104",
      patientName: "최정우",
      type: "INFO",
      message: "환자 대기 진입 완료: 안정 표준 프로토콜 개시",
    },
  ]);

  // Loader state for Gemini call
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);

  // Live ticking date/time state
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("ko-KR", { hour12: false }));
      setCurrentDate(
        now.toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: "short",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-advance elapsed time simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setRooms((prevRooms) =>
        prevRooms.map((room) => {
          if (!room.patient) return room;
          // Slowly increase elapsed time
          const nextElapsed = room.patient.elapsedTime < 60 ? room.patient.elapsedTime + 1 : 60;
          return {
            ...room,
            patient: {
              ...room.patient,
              elapsedTime: nextElapsed,
            },
          };
        })
      );
    }, 30000); // every 30s
    return () => clearInterval(timer);
  }, []);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  // Handler to toggle sound guide play state
  const handleToggleAudio = () => {
    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id !== selectedRoomId) return r;
        return {
          ...r,
          actuator: {
            ...r.actuator,
            audioPlaying: !r.actuator.audioPlaying,
          },
        };
      })
    );
  };

  // Modify Selected Room Telemetry manually to observe simulation live
  const handleUpdateTelemetry = (field: "shiveringLevel" | "smartphoneDetected" | "pulseRate", value: any) => {
    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id !== selectedRoomId) return r;

        const nextTelemetry = {
          ...r.telemetry,
          [field]: value,
        };

        // Synthesize description text
        if (field === "shiveringLevel") {
          nextTelemetry.skeletonMovement =
            value > 30
              ? "추위 노출로 인한 사지 미세 떨림 감지"
              : value > 15
              ? "경미한 상체 전율 포착"
              : "안정적인 근육 이완 상태";
        } else if (field === "smartphoneDetected") {
          nextTelemetry.skeletonMovement = value ? "스마트폰 주시 및 파지 자세" : "등받이 기대어 휴식 중";
        }

        return {
          ...r,
          telemetry: nextTelemetry,
        };
      })
    );
  };

  // Call server-side Google Gemini 3.5 Flash Adaptor
  const handleAdaptWithGemini = async () => {
    if (!selectedRoom.patient) return;
    setIsGeminiLoading(true);

    try {
      const response = await fetch("/api/analyze-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: selectedRoom.patient.name,
          age: selectedRoom.patient.age,
          examType: selectedRoom.patient.examType,
          shiveringLevel: selectedRoom.telemetry.shiveringLevel,
          smartphoneDetected: selectedRoom.telemetry.smartphoneDetected,
          elapsedTime: selectedRoom.patient.elapsedTime,
          skeletonMovement: selectedRoom.telemetry.skeletonMovement,
          ambientCct: selectedRoom.actuator.cctK,
          ambientLux: selectedRoom.actuator.luxPercent,
          ambientTemp: selectedRoom.actuator.tempCelsius,
        }),
      });

      const result = await response.json();

      // Update room state from Gemini recommendations
      setRooms((prevRooms) =>
        prevRooms.map((r) => {
          if (r.id !== selectedRoomId) return r;
          return {
            ...r,
            stabilityScore: result.stabilityScore,
            riskLevel: result.riskLevel,
            actuator: {
              cctK: result.actuatorControl.cctK,
              luxPercent: result.actuatorControl.luxPercent,
              tempCelsius: result.actuatorControl.tempCelsius,
              ambientAudioGuide: result.actuatorControl.ambientAudioGuide,
              audioPlaying: result.actuatorControl.ambientAudioGuide ? true : false,
            },
            analysisResult: {
              source: result.source || "Gemini-3.5-Flash",
              analysis: result.analysis,
              clinicalAction: result.clinicalAction,
              timestamp: new Date().toLocaleTimeString(),
            },
          };
        })
      );

      // Add a live log of Gemini Adaptive Intervention
      const newLog: EventLog = {
        id: `gemini-log-${Date.now()}`,
        timestamp: new Date().toTimeString().split(" ")[0],
        roomId: selectedRoomId,
        patientName: selectedRoom.patient.name,
        type: result.riskLevel === "HIGH" ? "CRITICAL" : result.riskLevel === "MEDIUM" ? "WARNING" : "INFO",
        message: `PET-Focus AI 피드백 적용: 안정성 수치 ${result.stabilityScore}% [CCT: ${result.actuatorControl.cctK}K, Temp: ${result.actuatorControl.tempCelsius}°C]`,
      };
      setLogs((prev) => [newLog, ...prev]);

    } catch (error) {
      console.error("Gemini adaptation error:", error);
    } finally {
      setIsGeminiLoading(false);
    }
  };

  // Handler to update room based on multimodal video AI analysis outcome
  const handleUpdateRoomWithVideoAnalysis = (analysisData: any) => {
    if (!selectedRoom.patient) return;
    
    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id !== selectedRoomId) return r;
        return {
          ...r,
          stabilityScore: analysisData.stabilityScore,
          riskLevel: analysisData.riskLevel,
          telemetry: {
            ...r.telemetry,
            shiveringLevel: analysisData.detectedShiveringLevel,
            smartphoneDetected: analysisData.detectedSmartphone,
            skeletonMovement: analysisData.detectedMovementDescription,
          },
          actuator: {
            ...r.actuator,
            cctK: analysisData.actuatorControl.cctK,
            luxPercent: analysisData.actuatorControl.luxPercent,
            tempCelsius: analysisData.actuatorControl.tempCelsius,
            ambientAudioGuide: analysisData.actuatorControl.ambientAudioGuide,
            audioPlaying: analysisData.actuatorControl.ambientAudioGuide ? true : false,
          },
          analysisResult: {
            source: analysisData.source || "Gemini-3.5-Flash-Vision",
            analysis: analysisData.analysis,
            clinicalAction: analysisData.clinicalAction,
            timestamp: new Date().toLocaleTimeString(),
          },
        };
      })
    );

    // Add a live log of Gemini Video Adaptive Intervention
    const newLog: EventLog = {
      id: `video-log-${Date.now()}`,
      timestamp: new Date().toTimeString().split(" ")[0],
      roomId: selectedRoomId,
      patientName: selectedRoom.patient.name,
      type: analysisData.riskLevel === "HIGH" ? "CRITICAL" : analysisData.riskLevel === "MEDIUM" ? "WARNING" : "INFO",
      message: `[실시간 영상 분석] PET-Focus AI 피드백 자동 조정 적용: 안정성 ${analysisData.stabilityScore}% [CCT: ${analysisData.actuatorControl.cctK}K, 온열 가온: ${analysisData.actuatorControl.tempCelsius}°C]`,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  const getExamTypeLabel = (type: string) => {
    if (type === "torso") return "전신 (Torso) PET-CT";
    if (type === "brain") return "대뇌 (Brain) PET-CT";
    return "심장 (Heart) PET-CT";
  };

  // Find overall alert status for HUD
  const activeCriticalLog = logs.find((l) => l.type === "CRITICAL");

  return (
    <div id="pet-focus-root" className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row">
      {/* 1. SIDEBAR (High Density Console Left Pane) */}
      <aside id="app-sidebar" className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col p-5 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Logo & Brand title */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-lg shadow flex items-center justify-center animate-pulse">
              <Activity size={20} />
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-white flex items-center gap-1.5">
                PET-Focus AI
                <span className="text-[9px] bg-blue-500/20 text-blue-400 font-semibold px-1.5 py-0.5 rounded-full border border-blue-500/30 font-mono">
                  PoC
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">
                실시간 환자 안정실 통합 관제
              </p>
            </div>
          </div>

          {/* Navigation Links inside Sidebar */}
          <div className="space-y-1.5">
            <span className="text-slate-500 uppercase text-[9px] font-bold tracking-widest block mb-2 px-1">
              관제 상태
            </span>
            <div className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold bg-slate-850/60 text-blue-400 border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <LayoutDashboard size={14} />
              실시간 대시보드
            </div>
          </div>
        </div>

        {/* Sidebar Footer status */}
        <div className="pt-4 border-t border-slate-800 mt-6 md:mt-0 text-[11px] text-slate-500 space-y-1">
          <p>로그인: 김해원</p>
          <p className="flex items-center gap-1.5">
            시스템 상태: <span className="text-emerald-500 font-semibold">● 정상 작동 중</span>
          </p>
        </div>
      </aside>

      {/* 2. MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header bar */}
        <header id="app-header" className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-sm md:text-base font-bold text-slate-100 flex items-center gap-2">
              핵의학 안정실 통합 관제
            </h2>
            {activeCriticalLog ? (
              <div className="hidden sm:flex gap-2 items-center bg-red-950/80 border border-red-800/80 text-red-400 px-3 py-1 rounded-full text-[10.5px] font-mono font-medium">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                ALERT: {activeCriticalLog.roomId} ({activeCriticalLog.patientName}) {activeCriticalLog.message.split(":")[0]}
              </div>
            ) : (
              <div className="hidden sm:flex gap-2 items-center bg-slate-800 px-3 py-1 rounded-full text-[10.5px] font-mono text-slate-300">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                STATUS: 전체 안정실 정상 가동 중
              </div>
            )}
          </div>

          <div className="flex items-center gap-5">
            {/* Live date/time clock */}
            <div className="text-right hidden xs:block">
              <div className="text-[10px] text-slate-400 font-semibold">{currentDate || "PET-CT Monitor"}</div>
              <div className="text-[12px] font-mono font-bold text-blue-400">{currentTime || "00:00:00"}</div>
            </div>
            {/* Operator Initials badge */}
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs font-bold text-slate-200 shadow-inner select-none">
              HW
            </div>
          </div>
        </header>

        {/* Dynamic content rendering inside High Density workspace */}
        <main id="main-content" className="flex-grow p-4 md:p-6 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT SUB-COLUMN: Whole Rooms Status Grid (Span 3) */}
              <div className="lg:col-span-3 space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <span>전체 안정실 현황</span>
                  <button
                    onClick={() => {
                      // Find first empty room, or default to selected room
                      const emptyRoom = rooms.find((r) => !r.patient);
                      const targetRoomId = emptyRoom ? emptyRoom.id : selectedRoomId;
                      setSelectedRoomId(targetRoomId);
                      const currentHHMM = new Date().toTimeString().split(" ")[0].substring(0, 5);
                      setFormInjectionTime(currentHHMM);
                      setFormName("");
                      setIsAddingPatient(true);
                    }}
                    className="flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded border border-blue-500/20 text-[10px] font-semibold transition-all"
                  >
                    <UserPlus size={11} />
                    환자 추가
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {rooms.map((room) => {
                    const progressPercent = room.patient
                      ? Math.min(100, (room.patient.elapsedTime / 60) * 100)
                      : 0;

                    const isSelected = room.id === selectedRoomId;

                    return (
                      <div
                        key={room.id}
                        id={`room-card-${room.id.replace(" ", "-")}`}
                        onClick={() => {
                          setSelectedRoomId(room.id);
                          if (!room.patient) {
                            setIsAddingPatient(true);
                          } else {
                            setIsAddingPatient(false);
                          }
                        }}
                        className={`p-3.5 rounded-xl cursor-pointer transition-all duration-200 border flex flex-col justify-between h-36 relative overflow-hidden ${
                          isSelected
                            ? "border-blue-500 bg-slate-900 ring-1 ring-blue-500/30"
                            : "border-slate-800 bg-slate-900/40 hover:bg-slate-900/70"
                        }`}
                      >
                        {/* Upper row */}
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-mono text-[9px] font-bold text-slate-500 block uppercase">
                              {room.id}
                            </span>
                            <h3 className="font-bold text-slate-200 text-xs mt-0.5">
                              {room.patient ? (
                                <>
                                  {room.patient.name}{" "}
                                  <span className="text-[10px] text-slate-500 font-normal">
                                    ({room.patient.age}세/{room.patient.gender})
                                  </span>
                                </>
                              ) : (
                                "안정실 비어있음"
                              )}
                            </h3>
                          </div>

                          {/* Action and Stability Score badge */}
                          {room.patient ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                                  room.stabilityScore >= 80
                                    ? "bg-emerald-950/40 text-emerald-400 border-emerald-800"
                                    : room.stabilityScore >= 55
                                    ? "bg-amber-950/40 text-amber-400 border-amber-800"
                                    : "bg-red-950/40 text-red-400 border-red-800 animate-pulse"
                                }`}
                              >
                                {room.stabilityScore}%
                              </span>
                              <button
                                id={`discharge-btn-${room.id.replace(" ", "-")}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRoomToDelete(room.id);
                                }}
                                className="p-1 bg-red-950/40 hover:bg-red-900 text-red-400 rounded border border-red-900/50 hover:border-red-500 transition-all cursor-pointer"
                                title="환자 퇴실 처리"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-400">
                              공실
                            </span>
                          )}
                        </div>

                        {/* Mid Row: Patient Info */}
                        {room.patient ? (
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>{getExamTypeLabel(room.patient.examType).split(" ")[0]}</span>
                              <span className="font-mono font-semibold">안정: {room.patient.elapsedTime}분 / 60분</span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-500 ${
                                  room.stabilityScore >= 80
                                    ? "bg-emerald-500"
                                    : room.stabilityScore >= 55
                                    ? "bg-amber-500"
                                    : "bg-red-500"
                                }`}
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10.5px] text-slate-500 italic flex justify-between items-center">
                            <span>대기실 청소 완료</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRoomId(room.id);
                                const currentHHMM = new Date().toTimeString().split(" ")[0].substring(0, 5);
                                setFormInjectionTime(currentHHMM);
                                setFormName("");
                                setIsAddingPatient(true);
                              }}
                              className="px-2 py-0.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded border border-blue-500/20 text-[9.5px] font-semibold transition-all cursor-pointer animate-pulse"
                            >
                              + 환자 배정
                            </button>
                          </div>
                        )}

                        {/* Lower tag */}
                        {room.patient ? (
                          <div className="flex items-center justify-between pt-1 text-[9px] font-mono">
                            <span className="text-slate-500 truncate max-w-[120px]">
                              {room.telemetry.smartphoneDetected ? "스마트폰 감지" : "안정 유지 상태"}
                            </span>
                            {room.riskLevel === "HIGH" ? (
                              <span className="text-red-400 font-bold">HIGH RISK</span>
                            ) : room.riskLevel === "MEDIUM" ? (
                              <span className="text-amber-400 font-bold">WARNING</span>
                            ) : (
                              <span className="text-emerald-400 font-bold">SAFE</span>
                            )}
                          </div>
                        ) : (
                          <div className="text-[9px] text-slate-600 font-mono">시뮬레이션 대기 중</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CENTER/RIGHT SUB-COLUMN: Detailed Focus Pane & Event Alerts (Span 9) */}
              <div className="lg:col-span-9 flex flex-col gap-6">
                
                {isAddingPatient || !selectedRoom.patient ? (
                  /* GORGEOUS INLINE ADD PATIENT FORM */
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-6 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 gap-3">
                      <div>
                        <h3 className="text-sm md:text-base font-bold text-slate-100 flex items-center gap-2">
                          <UserPlus className="text-blue-400" size={18} />
                          신규 대기 환자 입실 배정 ({selectedRoom.id})
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          안정실에 새로운 환자를 입실시키고 PET-CT 주사 후 대기 관제 프로토콜을 활성화합니다.
                        </p>
                      </div>
                      {selectedRoom.patient ? (
                        <span className="self-start sm:self-center text-[10px] font-mono text-rose-400 font-bold bg-rose-950/40 px-2 py-1 rounded border border-rose-900/40 animate-pulse">
                          STATUS: 기존 환자 교체 대기 ({selectedRoom.patient.name})
                        </span>
                      ) : (
                        <span className="self-start sm:self-center text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/40 px-2 py-1 rounded border border-emerald-900/40">
                          STATUS: 비어있음 (대기 중)
                        </span>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!formName.trim()) {
                          return;
                        }
                        
                        // Add the patient to the current room
                        setRooms((prevRooms) =>
                          prevRooms.map((r) => {
                            if (r.id !== selectedRoom.id) return r;
                            return {
                              ...r,
                              patient: {
                                name: formName,
                                age: formAge,
                                gender: formGender,
                                patientId: `PT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                                examType: formExamType,
                                injectionTime: formInjectionTime,
                                elapsedTime: 0,
                                doseMbq: formDose,
                              },
                              stabilityScore: 100, // default starting high
                              riskLevel: "LOW",
                              telemetry: {
                                shiveringLevel: 0,
                                smartphoneDetected: false,
                                skeletonMovement: "편안하게 등받이 이완 자세 유지",
                                pulseRate: 72,
                              },
                              actuator: {
                                cctK: 3000,
                                luxPercent: 20,
                                tempCelsius: 24.5,
                                ambientAudioGuide: "",
                                audioPlaying: false,
                              },
                              analysisResult: undefined,
                            };
                          })
                        );

                        // Log entry
                        const newLog: EventLog = {
                          id: `admit-log-${Date.now()}`,
                          timestamp: new Date().toTimeString().split(" ")[0],
                          roomId: selectedRoom.id,
                          patientName: formName,
                          type: "INFO",
                          message: `${formName} 환자 입실 배정 완료 [검사: ${getExamTypeLabel(formExamType).split(" ")[0]}, 투여량: ${formDose} MBq]`,
                        };
                        setLogs((prev) => [newLog, ...prev]);
                        
                        // Reset form fields
                        setFormName("");
                        setIsAddingPatient(false);
                      }}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Selected Room Selector */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">배정할 안정실</label>
                          <select
                            value={selectedRoomId}
                            onChange={(e) => setSelectedRoomId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all font-sans font-medium"
                          >
                            {rooms.map((room) => (
                              <option key={room.id} value={room.id}>
                                {room.id} {room.patient ? `(사용 중: ${room.patient.name})` : "(공실)"}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Name Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">환자 성명</label>
                          <input
                            type="text"
                            required
                            placeholder="성명 입력 (예: 김철수)"
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all"
                          />
                        </div>

                        {/* Age Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">나이 (세)</label>
                          <input
                            type="number"
                            required
                            min="1"
                            max="120"
                            value={formAge}
                            onChange={(e) => setFormAge(parseInt(e.target.value) || 50)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all"
                          />
                        </div>

                        {/* Gender selection */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300 block">성별</label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setFormGender("M")}
                              className={`flex-1 py-2.5 rounded-lg text-xs font-bold border transition-all ${
                                formGender === "M"
                                  ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/10"
                                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                              }`}
                            >
                              남성 (Male)
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormGender("F")}
                              className={`flex-1 py-2.5 rounded-lg text-xs font-bold border transition-all ${
                                formGender === "F"
                                  ? "bg-pink-600 border-pink-500 text-white shadow-md shadow-pink-500/10"
                                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                              }`}
                            >
                              여성 (Female)
                            </button>
                          </div>
                        </div>

                        {/* Injection Time */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">주사 투여 시각 (HH:MM)</label>
                          <input
                            type="text"
                            required
                            placeholder="예: 08:30"
                            value={formInjectionTime}
                            onChange={(e) => setFormInjectionTime(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all font-mono"
                          />
                        </div>

                        {/* Dose Mbq */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">FDG 방사능 투여량 (MBq)</label>
                          <input
                            type="number"
                            required
                            min="50"
                            max="600"
                            value={formDose}
                            onChange={(e) => setFormDose(parseInt(e.target.value) || 370)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all font-mono"
                          />
                        </div>

                        {/* Exam Type */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-300">예정 검사 구분</label>
                          <select
                            value={formExamType}
                            onChange={(e) => setFormExamType(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none transition-all"
                          >
                            <option value="torso">전신 (Torso) PET-CT</option>
                            <option value="brain">대뇌 (Brain) PET-CT</option>
                            <option value="heart">심장 (Heart) PET-CT</option>
                          </select>
                        </div>
                      </div>

                      {/* Submit buttons */}
                      <div className="flex gap-3 justify-end pt-3 border-t border-slate-850">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingPatient(false);
                            // Select first occupied room
                            const firstOccupied = rooms.find((r) => r.patient);
                            if (firstOccupied) {
                              setSelectedRoomId(firstOccupied.id);
                            }
                          }}
                          className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-lg border border-slate-800 transition-all cursor-pointer"
                        >
                          취소
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-lg shadow-blue-500/15 transition-all cursor-pointer"
                        >
                          <UserPlus size={14} />
                          안정실 환자 입실 배정 완료
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <>
                    {/* Upper Section: Selected Room Video stream & Gemini Analysis */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col xl:flex-row gap-5">
                      {/* Real-time Video Analyzer as the single primary monitoring feed */}
                      <div className="flex-grow flex flex-col min-w-0">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2 shrink-0">
                          <div className="text-[11px] font-mono font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Bot size={12} className="text-indigo-400" />
                            실시간 지능형 관제 피드 (Live Intelligent Monitoring Feed)
                          </div>
                        </div>

                        <div className="flex-1 min-h-[360px] flex flex-col">
                          <div className="flex-1 min-w-0">
                            <VideoAnalyzer
                              examType={selectedRoom.patient.examType}
                              patientName={selectedRoom.patient.name}
                              onAnalysisComplete={handleUpdateRoomWithVideoAnalysis}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Stability Indicator & Gemini Output */}
                      <div className="w-full xl:w-80 shrink-0 flex flex-col justify-between gap-4">
                        {/* Ring score & Risk assessment */}
                        <div className="bg-slate-850 border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
                          <div className="flex items-center gap-3">
                            {/* Stability Score Ring */}
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center font-mono font-bold text-sm border-2 ${
                                selectedRoom.stabilityScore >= 80
                                  ? "bg-emerald-950/20 text-emerald-400 border-emerald-500"
                                  : selectedRoom.stabilityScore >= 55
                                  ? "bg-amber-950/20 text-amber-400 border-amber-500"
                                  : "bg-red-950/20 text-red-500 border-red-500 animate-pulse"
                              }`}
                            >
                              {selectedRoom.stabilityScore}%
                            </div>
                            <div>
                              <span className="text-[9px] text-slate-500 font-semibold block uppercase tracking-wider">
                                STABILITY SCORE
                              </span>
                              <span
                                className={`text-[11.5px] font-bold ${
                                  selectedRoom.riskLevel === "HIGH"
                                    ? "text-red-400"
                                    : selectedRoom.riskLevel === "MEDIUM"
                                    ? "text-amber-400"
                                    : "text-emerald-400"
                                }`}
                              >
                                {selectedRoom.riskLevel === "HIGH"
                                  ? "주의: 안정이탈 위기"
                                  : selectedRoom.riskLevel === "MEDIUM"
                                  ? "경고: 부분 스트레스"
                                  : "안전: 표준 프로토콜"}
                              </span>
                            </div>
                          </div>

                          <button
                            id="gemini-adapt-btn"
                            onClick={handleAdaptWithGemini}
                            disabled={isGeminiLoading}
                            className="py-1 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg flex items-center justify-center gap-1.5 shadow transition-all disabled:bg-slate-700 disabled:text-slate-500 shrink-0"
                          >
                            <Sparkles size={11} className={isGeminiLoading ? "animate-spin" : ""} />
                            {isGeminiLoading ? "AI 분석..." : "Gemini 적응"}
                          </button>
                        </div>

                        {/* Gemini Reasoning AI text */}
                        <div className="flex-1 bg-slate-850/40 border border-slate-800/80 p-3.5 rounded-xl flex flex-col justify-between min-h-[160px]">
                          <div className="text-[9.5px] font-bold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                            Gemini AI Intelligent Advisor
                          </div>

                          {selectedRoom.analysisResult ? (
                            <div className="space-y-3 flex-grow flex flex-col justify-between">
                              <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-medium italic">
                                &ldquo;{selectedRoom.analysisResult.analysis}&rdquo;
                              </p>
                              <div className="bg-slate-900 p-2 rounded border border-slate-800 text-[10.5px]">
                                <span className="text-[8.5px] font-mono font-bold text-amber-400 block uppercase mb-0.5">
                                  의료진 임상 권고사항
                                </span>
                                <p className="text-slate-200 font-medium leading-relaxed">
                                  {selectedRoom.analysisResult.clinicalAction}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-6 text-[11px] text-slate-500 italic my-auto space-y-1.5">
                              <Info size={16} className="mx-auto text-slate-600" />
                              <p>&ldquo;Gemini AI 적응&rdquo; 버튼을 선택하시면</p>
                              <p className="text-[10px]">표준 지침과 대기 행동을 융합 진단합니다.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Simulation parameter sliders & Ambient actuator controls side-by-side */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                      {/* Variables Tweaker Slider Panel (Span 5) */}
                      <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4.5 space-y-4">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-wider">
                            환자 시뮬레이션 제어 패널 (Telemetry Tweak)
                          </span>
                          <p className="text-[10.5px] text-slate-400 mt-0.5">
                            실시간 생체 및 동작 변화를 조절하여 대기 가이드를 트리거하십시오.
                          </p>
                        </div>

                        <div className="space-y-4">
                          {/* Shivering slider */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-[11px] font-semibold text-slate-300">
                              <span>환자 미세 떨림 (Shivering)</span>
                              <span className="font-mono text-amber-400 font-bold bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
                                {selectedRoom.telemetry.shiveringLevel}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="80"
                              value={selectedRoom.telemetry.shiveringLevel}
                              onChange={(e) =>
                                handleUpdateTelemetry("shiveringLevel", parseInt(e.target.value))
                              }
                              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                          </div>

                          {/* Smartphone usage selection */}
                          <div className="space-y-1.5">
                            <span className="text-[11px] font-semibold text-slate-300 block">
                              스마트폰 디스플레이 사용 (Screen ON)
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleUpdateTelemetry("smartphoneDetected", true)}
                                className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border transition-all ${
                                  selectedRoom.telemetry.smartphoneDetected
                                    ? "bg-red-950/60 text-red-400 border-red-800/80"
                                    : "bg-slate-850 text-slate-400 border-slate-800 hover:text-slate-200"
                                }`}
                              >
                                사용 중
                              </button>
                              <button
                                onClick={() => handleUpdateTelemetry("smartphoneDetected", false)}
                                className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border transition-all ${
                                  !selectedRoom.telemetry.smartphoneDetected
                                    ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/80"
                                    : "bg-slate-850 text-slate-400 border-slate-800 hover:text-slate-200"
                                }`}
                              >
                                사용중단 (등받이 이완)
                              </button>
                            </div>
                          </div>

                          {/* Pulse Rate tweak */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-[11px] font-semibold text-slate-300">
                              <span>실시간 맥박수 (Pulse Rate)</span>
                              <span className="font-mono text-blue-400 font-bold bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-900/40">
                                {selectedRoom.telemetry.pulseRate} BPM
                              </span>
                            </div>
                            <input
                              type="range"
                              min="55"
                              max="120"
                              value={selectedRoom.telemetry.pulseRate}
                              onChange={(e) => handleUpdateTelemetry("pulseRate", parseInt(e.target.value))}
                              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                          </div>
                        </div>

                        {/* Metadata summary */}
                        <div className="pt-3 border-t border-slate-850 grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                          <div>
                            <span className="text-slate-500 block">등록번호</span>
                            <strong className="text-slate-300">{selectedRoom.patient.patientId}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block">투여량 MBq</span>
                            <strong className="text-rose-400 font-mono">⚡ {selectedRoom.patient.doseMbq} MBq (FDG)</strong>
                          </div>
                        </div>
                      </div>

                      {/* Ambient Controls underneath (Span 7) */}
                      <div className="xl:col-span-7">
                        <AmbientControls actuator={selectedRoom.actuator} onToggleAudio={handleToggleAudio} />
                      </div>
                    </div>
                  </>
                )}

                {/* Live Console Alert Stream Logs */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
                    <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                      <AlertTriangle className="text-amber-500" size={14} />
                      실시간 로그 및 제어 이력 (Active Command Logger)
                    </h3>
                    <span className="text-[10px] text-slate-500 font-mono">최근 1시간 내역</span>
                  </div>

                  {/* Log entries */}
                  <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 py-1 text-[11px] leading-relaxed border-b border-slate-850 last:border-0"
                      >
                        <span className="text-slate-500 font-mono shrink-0">{log.timestamp}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded font-mono text-[9px] font-bold tracking-tight shrink-0 uppercase border ${
                            log.type === "CRITICAL"
                              ? "bg-red-950/50 text-red-400 border-red-900/50"
                              : log.type === "WARNING"
                              ? "bg-amber-950/50 text-amber-400 border-amber-900/50"
                              : "bg-slate-800 text-slate-400 border-slate-700"
                          }`}
                        >
                          {log.type}
                        </span>
                        <span className="text-slate-500 font-bold shrink-0">[{log.roomId}]</span>
                        <p className="text-slate-300 truncate flex-1">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>

            </div>
          </div>
        </main>

        {/* 3. FOOTER */}
        <footer id="app-footer" className="bg-slate-900/40 text-slate-500 py-4 px-6 border-t border-slate-800/80 text-center text-[10.5px] space-y-1">
          <p className="font-medium">
            &copy; 2026 PET-Focus AI Project - 핵의학 대기실 실시간 지능형 환경 자율 관제 PoC 데모
          </p>
          <p className="font-mono text-[9.5px]">
            EANM / SNMMI FDG PET-CT Clinical Guideline Compliant (SUV Contrast Enhancement Ratio)
          </p>
        </footer>
      </div>
    </div>
  );
}
