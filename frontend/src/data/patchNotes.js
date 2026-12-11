// 패치 노트 — 커밋·배포 기록을 버전으로 묶은 것. 새로 배포할 때 맨 앞에 하나씩 추가한다.
// 버전 규칙: 앞자리 = 큰 단계(1 서버 구축 … 5 지금의 myWeb), 가운데 = 기능 묶음, 끝자리 = 작은 수정.
// areas: 바뀐 곳 — '화면'(프론트엔드, push하면 자동 배포) · '서버'(백엔드, 배포 스크립트로 반영)

export const PHASES = {
  5: '지금의 myWeb — 아키텍처 전환',
  4: '서비스 확장',
  3: '보안 강화',
  2: '운영',
  1: '서버 구축',
  0: '시작',
}

export const RELEASES = [
  {
    version: '5.19',
    date: '2026-12-11',
    title: '관리자 로그인 유지 30일',
    areas: ['서버'],
    items: ['한 번 로그인하면 30일 동안 유지 — 브라우저를 닫거나 서버를 재배포해도 다시 로그인하지 않아도 됨', '로그아웃하면 로그인 유지 쿠키도 함께 지움'],
  },
  {
    version: '5.18',
    date: '2026-12-09',
    title: '목록으로 돌아올 때 스크롤 끊김 수정',
    areas: ['화면'],
    items: ['상세 화면에서 목록으로 돌아올 때 보던 위치로 끊김 없이 바로 이동'],
  },
  {
    version: '5.17',
    date: '2026-12-09',
    title: 'AI 질문 안내',
    areas: ['화면'],
    items: ['AI 질문을 고르면 답의 근거(Archive의 글과 코드만)와 동작 방식을 짧게 안내'],
  },
  {
    version: '5.16',
    date: '2026-12-07',
    title: 'AI 질문 답변 읽기 쉽게 · 로그인 유지 1시간',
    areas: ['서버'],
    items: ['AI 질문 답변을 문단 나누기·목록·굵은 글씨로 정리해서 보여 줌', '관리자 로그인 유지 시간 30분 → 1시간'],
  },
  {
    version: '5.15',
    date: '2026-12-07',
    title: '교육 수료증 여러 장 · 헤더 정리',
    areas: ['화면', '서버'],
    items: [
      '교육 수료증을 사진·PDF 여러 개 첨부 — 여러 파일을 한 번에 골라 올리고 하나씩 삭제',
      '기존 수료증은 첨부 목록으로 자동 이동',
      '헤더의 Archive 홈 아이콘 제거 — 모바일에서 버전 표시와 겹치던 문제',
    ],
  },
  {
    version: '5.14',
    date: '2026-12-06',
    title: 'Notes 소분류 순서',
    areas: ['화면'],
    items: ['Notes 사이드바의 소분류를 이름순 대신 추가한 순서로 — 강의 섹션이 강의 순서대로 보인다'],
  },
  {
    version: '5.13',
    date: '2026-12-05',
    title: '패치 노트',
    areas: ['화면'],
    items: ['상단 설정 옆에 현재 버전 표시 — 올리면 최근 변경, 누르면 전체 패치 노트', '패치 노트 페이지 추가'],
  },
  {
    version: '5.12',
    date: '2026-12-05',
    title: '서버 연결 끊김 대비 · 지식 그래프 개선',
    areas: ['화면', '서버'],
    items: [
      '집 서버와 연결이 끊기면 저장된 사본을 보여 주고, 왼쪽 아래에 연결 상태와 재연결 시각 표시',
      '지식 그래프: 연결 없는 노드 필터, 노드 찾기, 덩어리별 배치로 보기 개선',
      '지식 그래프: 경력은 빼고 프로젝트만, 같은 기술의 다른 이름(Java 21 → Java 등)을 하나로',
      'Notes 목록: 그림 없는 글은 제목·분류로 만든 표지, Codebase는 썸네일 없이',
    ],
  },
  {
    version: '5.11',
    date: '2026-12-04',
    title: 'AI 질문 공개 · 분류 홈',
    areas: ['화면', '서버'],
    items: [
      'AI 질문을 방문자에게 공개 — 하루 전체 15번, 한 사람당 3번',
      'Notes·Codebase 분류 홈: 하위 분류별 미리보기와 전체 보기, 요약 그림 썸네일',
      '사이드바 분류 옆 바로가기 아이콘',
      '백엔드 배포 스크립트(빌드 → 전송 → 백업 → 재시작 → 확인)',
    ],
  },
  {
    version: '5.10',
    date: '2026-12-03',
    title: 'Database Engineer 중심 개편',
    areas: ['화면'],
    items: ['첫 화면과 소개를 Database Engineer 중심으로', '기술 스택을 15개로 정리하고 한눈에 보기를 그래프로', 'README 시각화와 배너'],
  },
  {
    version: '5.9',
    date: '2026-11-30',
    title: '지식 그래프 공개 · 공개 준비',
    areas: ['화면', '서버'],
    items: [
      '지식 그래프 보기를 누구나 열 수 있게(읽기 전용), 관리자는 조각·임베딩 모니터링',
      'Codebase 분류를 주제별 7개로',
      '공개 준비: 관리자 비밀번호 환경변수화, 메타 정보·아이콘·404 페이지',
    ],
  },
  {
    version: '5.8',
    date: '2026-11-23',
    title: 'Archive 통합 · 지식 그래프 · AI 질문',
    areas: ['화면', '서버'],
    items: [
      'Notes와 Codebase를 한 Archive로 — 양쪽 사이드바, 통합 검색',
      'MySQL → Neo4j 지식 그래프 동기화(저장할 때 반영, 전체 다시 맞추기)',
      'Hybrid RAG AI 질문(벡터 + 키워드 + 그래프 검색, Voyage 임베딩, Claude)',
      'AI 질문 대화 기록 저장, 대화 중 그림 숨김',
    ],
  },
  {
    version: '5.7',
    date: '2026-11-19',
    title: 'Codebase · 글 연결',
    areas: ['화면', '서버'],
    items: [
      'Codebase 추가 — 같은 코드를 여러 언어로, 주제 분류',
      '글에 관련 기술·프로젝트 연결, 기술 막대를 글·코드·프로젝트 수로 자동 계산',
      '코드 블록 복사·문법 강조, 교육 포스터·수료증 첨부',
    ],
  },
  {
    version: '5.6',
    date: '2026-11-17',
    title: '포트폴리오 개편',
    areas: ['화면'],
    items: [
      '전체 화면 첫 화면, 섹션별 페이지, 설정 패널(테마·글자 크기·움직임)',
      '경력·프로젝트 분리, 한눈에 보기 지도',
      '용어 설명을 본문 옆 메모(사이드노트)로',
    ],
  },
  {
    version: '5.5',
    date: '2026-11-10',
    title: '자체 호스팅',
    areas: ['화면', '서버'],
    items: ['집 Ubuntu 서버 + Cloudflare Tunnel로 백엔드 공개, 프론트엔드는 Cloudflare Workers', '커스텀 도메인 연결, 재배포 절차서', '교육 섹션 추가'],
  },
  {
    version: '5.4',
    date: '2026-11-05',
    title: 'Archive 분류 트리',
    areas: ['화면', '서버'],
    items: [
      '대분류 › 중분류 › 소분류 3단계 트리, 글에 이미지 첨부',
      'Mermaid 다이어그램, Pretendard 글꼴, Portfolio/Archive 전환 헤더',
      '편집기: 표 미리보기, 줄바꿈·문단 간격, 방향키가 표·그림을 건너뛰게',
    ],
  },
  {
    version: '5.3',
    date: '2026-10-06',
    title: '마크다운 에디터 · 자격증',
    areas: ['화면', '서버'],
    items: ['Archive를 라이브 마크다운 에디터로', '자격증 상세와 합격확인증 PDF 업로드'],
  },
  {
    version: '5.2',
    date: '2026-10-01',
    title: 'React 프론트엔드',
    areas: ['화면', '서버'],
    items: ['React(Vite) 프론트엔드와 관리자 모드 화면', '블로그를 Archive로 개편, 레거시 SSR·안 쓰는 도메인 정리', '프론트·백엔드 분리 배포 준비'],
  },
  {
    version: '5.1',
    date: '2026-09-18',
    title: 'REST API 전환',
    areas: ['서버'],
    items: ['Controller → REST API', '관리자 모드 도입, 포트폴리오 항목 API'],
  },
  {
    version: '5.0',
    date: '2026-09-14',
    title: '브라운필드 전환 시작',
    areas: ['서버'],
    items: ['로컬 DB를 H2 → MySQL로', 'Flyway로 스키마 버전 관리'],
  },
  {
    version: '4.1',
    date: '2026-07-08',
    title: '대시보드',
    items: ['뉴스 AI 요약에 Groq 적용', '매매일지 대시보드'],
  },
  {
    version: '4.0',
    date: '2026-06-17',
    title: '매매일지 플랫폼',
    items: ['매매일지 CRUD', '실시간 시세(업비트 API)', '뉴스 수집(RSS) + AI 요약, 번역 비동기 분리'],
  },
  {
    version: '3.0',
    date: '2026-06-15',
    title: '보안 강화',
    items: ['Service 레이어 권한 검증', 'Rate Limiting, XSS·CSRF 방어', '민감 정보 외부화, 컨트롤러 보안 테스트'],
  },
  {
    version: '2.0',
    date: '2026-06-15',
    title: '유지보수 · 운영',
    items: ['계층형 구조, 검색, 파일 업로드', 'MySQL 이관, RDS 백업', 'Spring Security 로그인·로그아웃, CI/CD, 로그 관리'],
  },
  {
    version: '1.0',
    date: '2026-01-21',
    title: '서버 구축',
    items: ['H2/JPA, Thymeleaf/Bootstrap', 'AWS EC2 배포와 도메인 연결', 'Nginx + HTTPS(Let’s Encrypt)'],
  },
  {
    version: '0.1',
    date: '2025-12-04',
    title: '프로젝트 시작',
    items: ['Spring Boot 프로젝트 생성, 첫 서버 실행'],
  },
]

export const CURRENT = RELEASES[0]
export const phaseOf = (version) => Number(version.split('.')[0])
