# 🏥 PET-Focus AI (PET-CT Patient Intelligent Ambient Caring & Monitoring System)

**핵의학 판독 품질 극대화를 위한 실시간 환자 안정실 관제 및 지능형 환경 제어 솔루션**

PET-CT 검사는 FDG 방사성 의약품 투여 후 환자가 완벽한 이완 상태를 유지하는 것이 핵심입니다. **PET-Focus AI**는 환자의 미세 떨림(Shivering), 스마트폰 사용(디스플레이 노출), 비정상 맥박 등을 실시간으로 감시하고, **Google Gemini 1.5/2.0 AI 모델**과 연동하여 조명(색온도/밝기), 실내 온도, 맞춤형 음향 가이드를 자동 제어하는 지능형 풀스택 관제 시스템입니다.

---

## 🚀 주요 기능 (Core Features)

1. **실시간 안정실 대시보드 (Real-time Ward Dashboard)**
   - 다중 안정실(101호~104호)의 점유 상태, 환자 정보(투여량, 투여 시각), 안정도 스코어(Stability Score) 및 리스크 레벨 실시간 표기.
   - 빈 안정실 선택 시 원클릭으로 간편하게 신규 환자를 입실 배정할 수 있는 **인라인 스마트 배정 폼** 제공.

2. **실시간 지능형 관제 피드 (Live Intelligent Monitoring Feed)**
   - 실제 카메라 피드 및 컴퓨터 비전(YOLOv8 기반 신체 스켈레톤 및 디스플레이 탐지) 시나리오를 고도화하여 시뮬레이션한 시각적 모니터링 패널.
   - 환자의 미세 움직임, 자세, 디스플레이 주시 여부를 시각적 바운딩 박스 및 실시간 상태 카드로 시각화.

3. **환자 상태 텔레메트리 시뮬레이터 (Patient Telemetry Tweak)**
   - 심사위원이 직접 환자의 **미세 떨림(0~80%)**, **스마트폰 디스플레이 사용 여부 (Screen ON/OFF)**, **실시간 맥박수(BPM)** 조절 가능.
   - 수치 변화에 따라 즉각적으로 안정도 점수가 하락하고 경고 로그가 발생하는 실시간 연동성 구현.

4. **Gemini AI 적응형 가이드 & 앰비언트 액추에이터 제어 (Gemini Smart Adaptation & Actuators)**
   - **Gemini 적응** 버튼 선택 시, 서버사이드 Gemini API가 환자의 **생체 데이터**, **행동 특성**, **검사 유형**(Brain, Torso, Heart PET)을 분석.
   - 분석 결과에 기반해 안정실 내 **조명 색온도(CCT K)**, **밝기(Lux)**, **온도(°C)**, **환자 진정용 맞춤 오디오 가이드 음원 및 대본**을 실시간으로 역방향 원격 제어(Actuation).
   - 예: 스마트폰 사용 및 대뇌 PET 검사 환자 감지 시 -> 조명을 암전 수준(20 Lux)으로 즉시 낮추고 색온도를 극도로 따뜻하게(2500K) 조정 후 스마트폰 사용 중단 음성 가이드 자동 방송.

5. **실시간 라이브 경고 콘솔 로그 (Live Event Console Logs)**
   - 안정실 이탈 위기, 임상 권고사항 발생, 장비 제어 등 모든 상태 변경을 시간별로 추적하고 시각화하는 이벤트 스트림 콘솔.

---

## 🛠️ 기술 스택 (Tech Stack)

- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion (부드러운 애니메이션), Lucide React (아이콘)
- **Backend**: Express, Node.js, Esbuild (생산용 CommonJS CJS 빌드 및 번들링)
- **AI Engine**: Google Gemini API via `@google/genai` TypeScript SDK (Server-Side proxying로 API Key 안전 보호)
- **Build Tool**: Vite (Vite Middleware 통합 개발 환경 구성)

---

## 📋 사전 요구 사항 (Prerequisites)

- **Node.js**: v18.0.0 이상 설치 권장
- **npm** 또는 **yarn** (본 가이드는 npm 기준 설명)
- **Google Gemini API Key**: [Google AI Studio](https://aistudio.google.com/)에서 발급 가능

---

## ⚙️ 설치 및 환경 설정 (Installation & Setup)

1. **저장소 복제 및 디렉토리 이동**
   ```bash
   git clone <제출된-github-저장소-url>
   cd pet-focus-ai
   ```

2. **의존성 라이브러리 설치**
   ```bash
   npm install
   ```

3. **환경 변수 설정 (`.env`)**
   - 프로젝트 루트 디렉토리에 `.env` 파일을 생성하고 아래 내용을 입력합니다.
   - `.env.example` 파일을 복사하여 사용하셔도 됩니다.
   ```env
   # Google Gemini API Key (서버사이드에서만 조회되며 클라이언트에 노출되지 않습니다)
   GEMINI_API_KEY="AIzaSyYourActualGeminiApiKeyGoesHere"

   # 개발 및 배포 환경의 포트 설정 (기본 포트: 3000)
   PORT=3000
   NODE_ENV=development
   ```

---

## 🏃‍♂️ 실행 순서 (Running the Application)

### 1. 개발 모드 실행 (Vite + Express 통합 서버)
코드 변경 사항이 실시간으로 반영되는 핫 리로딩 개발 서버를 구동합니다.
```bash
npm run dev
```
- 서버가 실행되면 브라우저에서 `http://localhost:3000`에 접속합니다.

### 2. 프로덕션 빌드 및 실행
실제 배포 및 심사위원 로컬 실행 시 최적화된 성능으로 앱을 빌드하고 실행하는 프로토콜입니다.
```bash
# 1. 클라이언트 정적 파일 빌드 및 백엔드 TS 서버 파일 번들링
npm run build

# 2. 빌드 완료된 CJS 서버 구동 (포트 3000)
npm run start
```
- 빌드된 애플리케이션은 `dist/` 폴더에 위치하며, `node dist/server.cjs`를 통해 완벽히 자체 내장형(self-contained) 서버로 작동합니다.

---

## 🕵️‍♂️ 심사위원 직접 재현 시나리오 (Step-by-Step Walkthrough)

심사위원이 시스템의 모든 가치와 완성도를 3분 이내에 직관적으로 검증할 수 있는 핵심 평가 동선입니다.

1. **[환자 입실 및 배정]**
   - 좌측 안정실 목록에서 **"비어있음"** 상태인 안정실(예: 안정실 102)을 클릭합니다.
   - 중앙 화면에 등장하는 **"신규 대기 환자 입실 배정"** 폼에서 환자 정보(`이름: 홍길동`, `나이: 55`, `성별: 남성`, `검사 구분: 대뇌(Brain) PET-CT`, `FDG 투여량: 370 MBq`)를 입력한 후 등록 버튼을 누릅니다.
   - 실시간 안정실 현황판과 입실 상태가 실시간으로 세팅됩니다.

2. **[상황적 위기 유도 (시뮬레이션 조작)]**
   - 등록한 환자의 상태 제어 패널(Telemetry Tweak)에서 **"환자 미세 떨림"** 슬라이더를 `65%`로 올립니다.
   - **"스마트폰 디스플레이 사용"** 버튼을 `사용 중` 상태로 전환합니다.
   - 이 시점부터 환자의 **Stability Score가 급격히 하락**하여 `HIGH` 또는 `MEDIUM` 위험군으로 전환되며, 하단 실시간 콘솔에 스마트폰 사용 차단 경고 및 미세 떨림 발생 로그가 기록됩니다.

3. **[Gemini AI 실시간 진단 및 원격 제어 작동]**
   - 우측 상단의 **"Gemini 적응"** (Sparkles 아이콘) 버튼을 클릭합니다.
   - 서버사이드 Gemini 1.5가 작동하여 현재 홍길동 환자의 상태(미세 떨림이 높고 스마트폰을 사용 중인데, **특히 대뇌 PET-CT를 앞두고 있어 대뇌 시각 자극 및 근육 대사를 억제해야 하는 임상적 제약 조건**)를 실시간 추론합니다.
   - **결과 확인**:
     - **Intelligent Advisor**: 환자의 뇌 대사 자극 방지 및 이완 가이드 AI 추천안 출력.
     - **액추에이터 원격 반응**: 조명이 즉시 따뜻한 색온도(2700K 이하) 및 극도의 암전 상태(15~20%)로 강제 전환되며, 에어컨 온도가 체온 보온을 위해 상승 조정됩니다.
     - **오디오 안내**: 진정용 클래식 힐링 음악과 함께 "홍길동 환자님, 대뇌 검사 전 완벽한 안정을 위해 스마트폰 사용을 잠시 멈춰주시고..." 라는 맞춤형 인공지능 안내 방송(Audio On 상태로 재생)이 시작됩니다.

---

## 📂 프로젝트 구조 (Project Structure)

```text
├── server.ts           # Express + Vite 미들웨어 기반 백엔드 (Gemini API 안전 중계)
├── package.json        # 의존성 정의 및 빌드/실행 스크립트
├── metadata.json       # 애플리케이션 플랫폼 구성 메타데이터
├── .env.example        # 환경변수 템플릿
├── src/
│   ├── App.tsx         # 메인 통합 관제 인터페이스 컴포넌트
│   ├── main.tsx        # React 렌더링 엔트리 포인트
│   ├── index.css       # 글로벌 Tailwind CSS v4 스타일 정의 및 폰트 가져오기
│   ├── types.ts        # 병동 상태, 환자 정보, 오디오 가이드 등의 타입 정의
│   ├── components/     # 모듈화된 관제 구성 요소들
│   │   ├── VideoAnalyzer.tsx  # YOLOv8 가상 컴퓨터 비전 시뮬레이터 피드
│   │   └── AmbientControls.tsx # 실시간 조명, 온도, 오디오 액추에이터 제어 패널
```

---

## 🛡️ 라이선스 및 유의사항 (License & Notes)
- 본 애플리케이션은 핵의학 안정실이라는 특수 의료 환경 속 환자의 안전 및 최적의 판독 결과 보장을 위해 설계되었습니다.
- 심사 시 원활한 AI 동작을 위해 유효한 **GEMINI_API_KEY**를 반드시 `.env` 파일에 기입해 주셔야 실시간 앰비언트 원격 제어가 정상 작동합니다.
