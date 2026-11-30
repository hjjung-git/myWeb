# myWeb

![Java](https://img.shields.io/badge/Java%2021-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot%204-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React%2018-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-CC0200?style=flat-square&logo=flyway&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Neo4j](https://img.shields.io/badge/Neo4j-4581C3?style=flat-square&logo=neo4j&logoColor=white)
![Claude](https://img.shields.io/badge/Claude%20API-D97757?style=flat-square&logo=anthropic&logoColor=white)
![Ubuntu](https://img.shields.io/badge/Ubuntu%20Home%20Server-E95420?style=flat-square&logo=ubuntu&logoColor=white)

> 기획부터 개발·배포·운영까지 직접 하는 개인 플랫폼 — **Portfolio**(나를 소개하는 이력) + **Archive**(공부하고 경험한 것을 쌓는 기록)
>
> 🔗 **https://hnjnjng.win**

<!-- 스크린샷: docs/images/ 에 home.png, archive.png 를 넣으면 아래 주석을 풀어 쓴다 -->
<!-- ![Portfolio](docs/images/home.png) ![Archive](docs/images/archive.png) -->

<br>

---

## Overview

처음엔 Spring Boot 서버를 직접 구축·운영해 보는 프로젝트로 시작해, 암호화폐 매매일지 서비스까지 키웠던 서버다. 이 서버를 새로 만들지 않고 **브라운필드(Brownfield) 방식으로 점진 전환**해 개인 포트폴리오 플랫폼으로 바꿨다 — 서버 렌더링(Thymeleaf)을 React + REST API로 분리하고, 스키마를 Flyway로 버전 관리하며, 쓰지 않는 도메인(뉴스·보유현황·매매일지)은 정리했다. 지금은 집의 노트북(Ubuntu) 한 대에서 24시간 운영한다.

사이트는 두 축으로 구성된다.

- **Portfolio** — 소개(FDE 지향), 기술 스택, 경력, 프로젝트, 교육, 어학/자격증
- **Archive** — 공부한 내용(**Notes**)과 재사용할 코드(**Codebase**)를 한곳에 쌓고, **지식 그래프(Neo4j)** 로 연결해 **Hybrid RAG** 로 질문에 답한다

진행 배경과 기술적 결정은 [docs/architecture-migration-log.md](docs/architecture-migration-log.md)에 기록한다.

<br>

---

## Features

### Portfolio
- 홈 한 화면에 영역별 Overview, 영역마다 전용 페이지(About · Skills · Projects · 교육 · 어학/자격증)
- 기술 스택 막대가 Archive 글·Codebase 코드·프로젝트 수로 자동 계산되고, 관리자가 정한 숙련도 눈금과 함께 표시
- 프로젝트 상세는 README 형식(마크다운 + mermaid), 연결된 GitHub 저장소의 언어 비율을 자동 표시
- 교육 수료증·포스터, 자격증 합격확인증 첨부(파일 첫 바이트로 실제 형식을 확인)

### Archive
- **Notes**: 대분류 › 중분류 › 소분류 트리, Obsidian Live Preview 방식 마크다운 에디터(CodeMirror 6), 이미지 붙여넣기, 오른쪽 여백 용어 메모, 코드 블록 문법 강조·복사
- **Codebase**: 같은 개념을 여러 언어 칸(Python · Java · C++ · JavaScript · SQL …)으로 한 글에 담는 코드 저장소, 주제별 분류
- **통합 검색**: 글과 코드를 한 번에 찾고 ↑↓·Enter로 이동
- **지식 그래프**: 글·코드·프로젝트·기술·분류를 Neo4j로 자동 동기화(저장 시 반영), 누구나 읽기 전용 그래프 보기
- **AI 질문(Hybrid RAG)**: 벡터 검색 + 키워드(전문) 검색을 RRF로 합치고, 그래프 관계로 문맥을 넓혀 Claude가 자료만 근거로 답하고 출처를 단다(현재 관리자 전용)

### 공통
- 관리자 모드(세션 인증 + CSRF, 로그인 시도 횟수 제한)에서만 작성/수정/삭제, 조회는 누구나
- 라이트/다크 테마, 움직임 줄이기 설정, 모바일 대응

<br>

---

## Architecture

```mermaid
flowchart LR
    U[브라우저] --> CF[Cloudflare Workers<br/>React SPA]
    U -->|/api| T[Cloudflare Tunnel]
    T --> S[Spring Boot REST API<br/>Ubuntu 홈서버]
    S --> M[(MySQL<br/>원본 데이터)]
    S -->|저장 후 비동기 동기화| N[(Neo4j<br/>그래프 + 벡터 인덱스)]
    S -->|임베딩| V[Voyage AI]
    S -->|답변 생성| C[Claude API]
```

- **MySQL이 원본, Neo4j는 파생** — 글·코드를 저장하면 트랜잭션 커밋 후 이벤트로 그래프와 검색 조각(Chunk)을 다시 맞춘다. 그래프 쪽이 실패해도 저장에는 영향이 없다.
- 내용이 바뀐 조각만 다시 임베딩한다(내용 해시 비교) — 외부 API 비용을 줄이기 위함.
- 프론트와 백엔드가 서로 다른 origin이라 프론트는 `VITE_API_BASE_URL`로 API 주소를 받고, 백엔드는 CORS + 쿠키 세션으로 대응한다.
- 공유기 포트포워딩 없이 Cloudflare Tunnel로 외부에 공개한다. 비밀값(DB·API 키·관리자 비밀번호)은 서버 `/etc/myweb.env`에만 둔다.

<br>

---

## Tech Stack

| 분류 | 기술 |
| :--- | :--- |
| Frontend | React 18 · Vite 6 · React Router 6 · CodeMirror 6 · react-markdown · rehype-highlight · mermaid |
| Backend | Java 21 · Spring Boot 4 · Spring Data JPA · Spring Security · Bean Validation |
| Database | MySQL · Flyway (V1~V14) · Neo4j 2026 (Query API, 벡터·전문 인덱스) |
| AI | Voyage AI 임베딩 · Claude API · Hybrid RAG(벡터 + 키워드 + 그래프) |
| Deployment | Cloudflare Workers(프론트) · Cloudflare Tunnel · Ubuntu 홈서버(systemd) |
| Build | Maven (mvnw) · npm |
| 레거시 (종료) | Thymeleaf · Bootstrap · H2 · AWS EC2 · AWS RDS · Nginx · Let's Encrypt |

<br>

---

## Project Milestone

<details>
<summary><b>1~4. 서버 구축 → 운영 → 보안 강화 → 서비스 확장(매매일지 플랫폼)</b> (완료, 펼쳐보기)</summary>

### 1. 서버 구축

| 단계 | 내용 | 상태 |
| :--- | :--- | :---: |
| Step 1 | 개발 환경 구성 (JDK, IDE, Spring Boot 초기화) | ✅ |
| Step 2 | DB 엔지니어링 (H2, JPA, Entity/Repository 구성) | ✅ |
| Step 3 | UI/UX 엔지니어링 (Thymeleaf, Bootstrap) | ✅ |
| Step 4 | 시스템 관리 (AWS EC2, Elastic IP, 도메인) | ✅ |
| Step 5 | 보안 엔지니어링 (Nginx, HTTPS, Let's Encrypt) | ✅ |

### 2. 유지보수 및 운영

| 단계 | 내용 | 상태 |
| :--- | :--- | :---: |
| Step 1 | 기능 및 코드 관리 (계층형 아키텍처, 검색, 파일 업로드) | ✅ |
| Step 2 | 데이터 관리 (MySQL 이관, RDS 백업) | ✅ |
| Step 3 | 사용자 인증 및 접근 제어 (Spring Security) | ✅ |
| Step 4 | 인프라 유지보수 (CI/CD, 로그 관리) | ✅ |

### 3. 보안 강화

| 단계 | 내용 | 상태 |
| :--- | :--- | :---: |
| Step 1 | Service 레이어 권한 검증 | ✅ |
| Step 2 | Rate Limiting · XSS / CSRF 방어 | ✅ |
| Step 3 | 민감정보 외부화 (환경변수 / Secrets Manager) | ✅ |
| Step 4 | 컨트롤러 보안 테스트 | ✅ |

### 4. 서비스 확장 (매매일지 플랫폼)

| 단계 | 내용 | 상태 |
| :--- | :--- | :---: |
| Step 1 | 다크 테마 · 대시보드 레이아웃 전환 | ✅ |
| Step 2 | 콘텐츠 타입 분리 (TRADE\_LOG / INSIGHT) + DB 스키마 | ✅ |
| Step 3 | 매매일지 CRUD | ✅ |
| Step 3.5 | 푸시 패널 분할 레이아웃 (사이드바 → 패널 슬라이드인) | ✅ |
| Step 3.6 | 폼 가운데 정렬 · 사이드바 설정 오버레이 | ✅ |
| Step 4 | 실시간 시세 (업비트 API) + 뉴스 자동 수집 (RSS) | ✅ |
| Step 4-B | 포트폴리오 직접 입력 (보유 현황 · 평가손익) | ✅ |
| Step 4-C | 뉴스 내부 상세보기 + AI 한국어 요약 (Groq / Llama) | ✅ |
| Step 4-D | 번역 비동기 분리 (RSS 수집↔번역 스케줄러 분리) + H2 파일 DB 전환 | ✅ |

</details>

### 5. 아키텍처 마이그레이션 · 포트폴리오 플랫폼 전환

| 단계 | 내용 | 상태 |
| :--- | :--- | :---: |
| Step 1 | 로컬 개발 DB 전환 (H2 → 자체 구축 MySQL) | ✅ |
| Step 2 | Flyway 도입 (스키마 버전 관리) | ✅ |
| Step 3 | 기존 Controller REST API 전환 | ✅ |
| Step 4 | React 프론트엔드 구축 및 포트폴리오 통합 | ✅ |
| Step 5 | 레거시 SSR 및 제외 도메인(뉴스/보유현황/매매일지) 코드 정리 | ✅ |
| Step 6 | 포트폴리오 콘텐츠 관리 (경력·프로젝트·어학/자격증 CRUD, 합격확인증 PDF) | ✅ |
| Step 7 | Archive 개편 (3단계 분류 트리, markdown 라이브 에디터, 이미지 DB 저장) | ✅ |
| Step 8 | 자체 호스팅 배포 (Ubuntu 홈서버 + Cloudflare Tunnel) | ✅ |
| Step 9 | Archive 통합 (Notes + Codebase, 통합 검색) | ✅ |
| Step 10 | 지식 그래프 (Neo4j 동기화, 읽기 전용 그래프 보기) | ✅ |
| Step 11 | Hybrid RAG AI 질문 (임베딩 · 벡터/키워드 검색 · Claude) | ✅ |

<br>

---

## Quick Start

사전 준비: JDK 21, Node.js 22 이상, 로컬 MySQL

```bash
# 1) 로컬 설정 파일 만들기 (DB 접속 정보 입력)
cp my-server/src/main/resources/application-local.properties.example \
   my-server/src/main/resources/application-local.properties

# 2) 백엔드 (REST API 서버, 8081) — 첫 실행 때 Flyway가 스키마를 자동으로 맞춘다
cd my-server
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run

# 3) 프론트엔드 (새 터미널에서, 5173 — 개발 중 /api 요청은 8081로 프록시)
cd frontend
npm install
npm run dev
```

접속 → http://localhost:5173

- 코드를 바꿨는데 예전 동작이 남아 있으면 `./mvnw clean spring-boot:run`으로 다시 빌드한다.
- 배포 절차 → [docs/deploy.md](docs/deploy.md)

<br>

---

## Documentation

| 문서 | 내용 |
| :--- | :--- |
| [docs/architecture-migration-log.md](docs/architecture-migration-log.md) | 아키텍처 마이그레이션 진행 기록 (결정 이유 + 진행 상황) |
| [docs/deploy.md](docs/deploy.md) | 배포 및 운영 절차 |
| [docs/deploy-runbook.md](docs/deploy-runbook.md) | 홈서버 재배포·Neo4j·AI 키 설정 절차 |
| [docs/cross-platform-dev.md](docs/cross-platform-dev.md) | macOS · Windows 개발 환경 통일 점검 |
| [docs/study-notes.md](docs/study-notes.md) | 핵심 개념 정리 (서버 구축~보안 강화 경험 기반) |
