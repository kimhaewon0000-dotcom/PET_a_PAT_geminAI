import { Room, SimulationScenario, ValidationReport } from "./types";

// Standard PET-CT Guidelines (EANM / SNMMI Guidelines)
export const PET_GUIDELINES = [
  {
    category: "온도 및 갈색지방(BAT) 관리",
    title: "갈색지방(Brown Adipose Tissue) 활성화 방지",
    description: "FDG 주입 후 대기실 온도가 낮으면 체온 유지를 위해 갈색지방이 활성화되어 고농도의 FDG가 어깨, 목, 척추 주위에 대칭적으로 섭취됩니다. 이는 암 전이 병변 판독에 치명적인 위양성을 유발하므로 대기실 온도는 최소 24°C 이상으로 따뜻하게 유지해야 합니다.",
    standard: "실내 온도 24.0°C ~ 25.5°C 유지, 필요 시 온열 담요 제공",
    authority: "EANM FDG PET-CT Procedure Guidelines v2.0"
  },
  {
    category: "뇌 피질 자극(Cortical Stimulus) 관리",
    title: "시각 및 운동 피질 FDG 섭취 차단",
    description: "대기 중 스마트폰을 보거나 글을 읽는 행위는 후두엽 시각 피질(Visual Cortex)을 활성화하며, 화면 터치 등 손동작은 전두엽 운동 피질(Motor Cortex)에 FDG 축적을 유도하여 뇌 PET-CT 판독을 크게 왜곡시킵니다.",
    standard: "스마트폰 사용 일체 금지, 대기실 암전(조도 10% 이하), 필요 시 안대 제공",
    authority: "SNMMI Brain PET Imaging Procedure Guideline"
  },
  {
    category: "골격근 이완 및 구어 억제",
    title: "구강 및 목부위 골격근 인장 대사 억제",
    description: "대기 중에 껌을 씹거나 동반자와 말을 하는 경우, 저작근 및 성대 근육에 방사성 의약품이 강하게 섭취되어 두경부 영역의 림프절 전이 여부 판단에 심각한 오류를 야기합니다.",
    standard: "대화 금지, 저작 금지, 침대에 완전히 이완하여 누워있기",
    authority: "NEMA / Standard Protocol for FDG Administration"
  }
];

// Initial Rooms Setup
export const INITIAL_ROOMS: Room[] = [
  {
    id: "안정실 101",
    patient: {
      name: "홍길동",
      age: 64,
      gender: "M",
      patientId: "PT-2026-0711",
      examType: "torso",
      injectionTime: "07:15",
      elapsedTime: 25,
      doseMbq: 370
    },
    actuator: {
      cctK: 4000,
      luxPercent: 50,
      tempCelsius: 21.5, // slightly cold
      ambientAudioGuide: "",
      audioPlaying: false
    },
    telemetry: {
      shiveringLevel: 32, // high shivering
      smartphoneDetected: false,
      skeletonMovement: "체온 저하로 인한 사지 미세 떨림 감지",
      pulseRate: 74
    },
    stabilityScore: 68,
    riskLevel: "MEDIUM"
  },
  {
    id: "안정실 102",
    patient: {
      name: "이지민",
      age: 28,
      gender: "F",
      patientId: "PT-2026-0924",
      examType: "brain",
      injectionTime: "07:30",
      elapsedTime: 12,
      doseMbq: 220
    },
    actuator: {
      cctK: 4500,
      luxPercent: 70, // too bright
      tempCelsius: 22.5,
      ambientAudioGuide: "환자분, 정확한 뇌 PET 판독 검사를 위해 스마트폰 사용을 잠시 멈추시고, 조명을 어둡게 하였으니 편안히 눈을 감고 전신을 이완해 주십시오.",
      audioPlaying: false
    },
    telemetry: {
      shiveringLevel: 0,
      smartphoneDetected: true, // smartphone active
      skeletonMovement: "스마트폰 주시 및 터치 반복",
      pulseRate: 88
    },
    stabilityScore: 45,
    riskLevel: "HIGH"
  },
  {
    id: "안정실 103",
    patient: {
      name: "김영수",
      age: 81,
      gender: "M",
      patientId: "PT-2026-0082",
      examType: "heart",
      injectionTime: "07:05",
      elapsedTime: 45,
      doseMbq: 320
    },
    actuator: {
      cctK: 3000,
      luxPercent: 15,
      tempCelsius: 24.0,
      ambientAudioGuide: "어르신, 현재 움직이시면 낙상의 위험이 높습니다. 침대에서 일어나지 마시고 편안히 누워 계시면 곧 간호사가 방문하겠습니다.",
      audioPlaying: false
    },
    telemetry: {
      shiveringLevel: 5,
      smartphoneDetected: false,
      skeletonMovement: "심한 안절부절, 상체 일으키기 시도 (낙상 우려)",
      pulseRate: 95 // elevated pulse
    },
    stabilityScore: 50,
    riskLevel: "HIGH"
  },
  {
    id: "안정실 104",
    patient: {
      name: "최정우",
      age: 51,
      gender: "M",
      patientId: "PT-2026-0341",
      examType: "torso",
      injectionTime: "07:40",
      elapsedTime: 2,
      doseMbq: 370
    },
    actuator: {
      cctK: 3000,
      luxPercent: 20,
      tempCelsius: 24.5,
      ambientAudioGuide: "",
      audioPlaying: false
    },
    telemetry: {
      shiveringLevel: 2,
      smartphoneDetected: false,
      skeletonMovement: "편안하게 등받이 이완 자세 유지",
      pulseRate: 65
    },
    stabilityScore: 98,
    riskLevel: "LOW"
  }
];

// Preconfigured Clinical Simulation Scenarios
export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: "sc-shiver",
    title: "추위 노출로 인한 갈색지방 활성화 위기",
    description: "64세 남성 환자가 전신 PET-CT 검사 대기 중 에어컨 풍향으로 인해 미세 떨림(Shivering)이 감지됨. 환자는 인지하지 못하지만 BAT FDG 과다 축적 경고 상태.",
    patient: {
      name: "홍길동",
      age: 64,
      gender: "M",
      patientId: "PT-2026-0711",
      examType: "torso",
      injectionTime: "07:15",
      elapsedTime: 25,
      doseMbq: 370
    },
    telemetry: {
      shiveringLevel: 38,
      smartphoneDetected: false,
      skeletonMovement: "어깨 및 요추부 근육 수축 반사 감지 (떨림)",
      pulseRate: 72
    },
    cctK: 4500,
    luxPercent: 50,
    tempCelsius: 21.0
  },
  {
    id: "sc-smartphone",
    title: "젊은 환자의 무의식적 스마트폰 사용 (대뇌 활성)",
    description: "28세 여성 뇌 PET 환자가 대기실 진입 후 무심코 유튜브 동영상을 시청하며 채팅을 침. 후두엽 및 전두엽 대뇌 혈류 대사 급격히 조장 상태.",
    patient: {
      name: "이지민",
      age: 28,
      gender: "F",
      patientId: "PT-2026-0924",
      examType: "brain",
      injectionTime: "07:30",
      elapsedTime: 12,
      doseMbq: 220
    },
    telemetry: {
      shiveringLevel: 0,
      smartphoneDetected: true,
      skeletonMovement: "경추 전굴 자세(고개 숙임) 및 양손 파지 감지",
      pulseRate: 82
    },
    cctK: 4000,
    luxPercent: 70,
    tempCelsius: 23.0
  },
  {
    id: "sc-fall",
    title: "고령 환자의 조급증 및 안정실 낙상(Fall) 위험",
    description: "81세 심근 PET 대기 고령 환자. 대기실 소음과 불안감으로 수차례 상체를 완전히 일으키고 침대 아래로 발을 내딛는 낙상 일보 직전 상태.",
    patient: {
      name: "김영수",
      age: 81,
      gender: "M",
      patientId: "PT-2026-0082",
      examType: "heart",
      injectionTime: "07:05",
      elapsedTime: 45,
      doseMbq: 320
    },
    telemetry: {
      shiveringLevel: 8,
      smartphoneDetected: false,
      skeletonMovement: "골반 위치 상승 및 양발 지면 착지 위험 감지",
      pulseRate: 102
    },
    cctK: 3000,
    luxPercent: 15,
    tempCelsius: 24.0
  },
  {
    id: "sc-anxiety",
    title: "폐쇄 공포증 환자의 급격한 맥박 및 긴장 상승",
    description: "45세 여성 환자가 좁은 안정실 내부의 적막감으로 극도 불안감을 호소하며 교감신경 항진(심박수 110회) 및 가쁜 호흡을 보임.",
    patient: {
      name: "한소희",
      age: 45,
      gender: "F",
      patientId: "PT-2026-1104",
      examType: "torso",
      injectionTime: "08:00",
      elapsedTime: 5,
      doseMbq: 370
    },
    telemetry: {
      shiveringLevel: 15,
      smartphoneDetected: false,
      skeletonMovement: "상체 뒤척임 및 안절부절 동작 반복",
      pulseRate: 110
    },
    cctK: 4000,
    luxPercent: 40,
    tempCelsius: 23.5
  }
];

// Pre-generated 100 Virtual Scenario Validation Dataset for visual metrics reporting
export const VALIDATION_STATS_DATA = {
  totalScenarios: 100,
  conformanceRate: "98.5%",
  averageStabilityGain: "+32.4%",
  shiveringCorrected: 42,
  smartphoneRestricted: 35,
  fallRiskPrevented: 18,
  otherInterventions: 5,
  categories: [
    { name: "온도 가온 조절 (BAT 억제)", count: 42, successRate: 100 },
    { name: "조도 강제 암전 (대뇌 억제)", count: 35, successRate: 97.1 },
    { name: "지향성 음성 가이드 (이완 유도)", count: 18, successRate: 100 },
    { name: "의료진 위험 긴급 호출", count: 5, successRate: 100 }
  ]
};

// Generates 10 pre-loaded list items for interactive list review under validation suite
export const MOCK_VALIDATION_REPORTS: ValidationReport[] = [
  {
    id: "VAL-001",
    scenarioTitle: "BAT 위험군: 72세 전신 암 대기 환자",
    examType: "torso",
    conformance: "EANM Guideline Sec 4.1 부합",
    score: 99,
    adjustments: [
      { type: "온도 보온", before: "21.2°C", after: "25.0°C" },
      { type: "색온도 완화", before: "4500K", after: "2700K" }
    ],
    comment: "온도를 25도로 즉시 보온 가온하여 갈색지방 활성화를 완벽 차단함. FDG가 목 및 척추 부위에 비특이적으로 대사되는 것을 억제하여 판독 품질 대폭 개선 예상."
  },
  {
    id: "VAL-002",
    scenarioTitle: "스마트폰 집착: 35세 뇌 종양 추적 환자",
    examType: "brain",
    conformance: "SNMMI Brain Sec 2 부합",
    score: 96,
    adjustments: [
      { type: "조도 다운", before: "80%", after: "5%" },
      { type: "안내 가이드", before: "없음", after: "휴대폰 제한 음성 경고" }
    ],
    comment: "조도를 즉각 5%의 극소 암전 상태로 내려 스마트폰 디스플레이 조도 자극을 감쇄하였으며, 후두엽 대사 섭취를 효과적으로 안정화 시킴."
  },
  {
    id: "VAL-003",
    scenarioTitle: "낙상 일보직전: 88세 알츠하이머 환자",
    examType: "brain",
    conformance: "환자 안전 절차 Sec 10 부합",
    score: 98,
    adjustments: [
      { type: "조도 상승", before: "5%", after: "80%" },
      { type: "간호 스테이션 연동", before: "대기", after: "긴급 비상 벨 울림" }
    ],
    comment: "환자 탈출 시도 감지 즉시 안전 시야 확보를 위해 밝기를 최고(80%)로 높이고, 스피커로 착석 유도 방송 송출과 함께 간호사 정지로 호출 연동됨."
  },
  {
    id: "VAL-004",
    scenarioTitle: "심박 급상승: 59세 협심증 의증 환자",
    examType: "heart",
    conformance: "심근 PET 프로토콜 부합",
    score: 95,
    adjustments: [
      { type: "색온도 완화", before: "4000K", after: "2500K" },
      { type: "앰비언트 케어", before: "꺼짐", after: "안정 음악 & 호흡 유도" }
    ],
    comment: "심장 안정 유도를 위한 고요한 백색소음 및 이완 조명을 매칭하여 7분만에 교감신경 안정세 및 심박 강하(105 -> 81)를 실현함."
  },
  {
    id: "VAL-005",
    scenarioTitle: "Bat 위험군: 50세 유방암 림프절 전이 대기자",
    examType: "torso",
    conformance: "EANM Guideline Sec 4.1 부합",
    score: 97,
    adjustments: [
      { type: "온도 보온", before: "22.0°C", after: "25.2°C" },
      { type: "안내 가이드", before: "없음", after: "온열 장치 가동 안내 송출" }
    ],
    comment: "주입 초기 따뜻한 온도를 조성해 BAT 간섭을 제거함으로써 겨드랑이 림프절(Axillary Nodes)의 미세 전이 부위 대사량(SUV) 측정 대조도 향상."
  }
];
