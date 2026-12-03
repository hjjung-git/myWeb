<div align="center">

# myWeb

**직접 만들고, 24시간 운영하는 포트폴리오 + 기록 플랫폼**

🔗 **[hnjnjng.win](https://hnjnjng.win)**

![Java](https://img.shields.io/badge/Java%2021-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot%204-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-CC0200?style=flat-square&logo=flyway&logoColor=white)
![Neo4j](https://img.shields.io/badge/Neo4j-4581C3?style=flat-square&logo=neo4j&logoColor=white)
![React](https://img.shields.io/badge/React%2018-61DAFB?style=flat-square&logo=react&logoColor=black)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Claude](https://img.shields.io/badge/Claude%20API-D97757?style=flat-square&logo=anthropic&logoColor=white)

<img src="docs/images/banner.png" alt="myWeb" width="860">

</div>

<br>

## 📌 한눈에

| 항목 | 내용 |
| :--- | :--- |
| **무엇** | 포트폴리오(나를 소개) + Archive(공부·코드 기록)를 한 사이트로 |
| **어떻게** | 운영 중인 기존 서버를 멈추지 않고 단계적으로 전환(브라운필드) |
| **어디서** | 집 노트북(Ubuntu) 1대 + Cloudflare, 24시간 운영 |
| **누가** | 기획 · 개발 · 배포 · 운영 1인 |

<br>

## 🧭 사이트 구성

| Portfolio | Archive |
| :--- | :--- |
| 소개 · 기술 스택 · 경력 · 프로젝트 · 교육 · 자격증 | **Notes**(공부 글) + **Codebase**(재사용 코드) |
| 기술 스택 막대 = 글·코드·프로젝트 수로 자동 계산 | 대분류 › 중분류 › 소분류 트리, 라이브 마크다운 에디터 |
| 프로젝트 상세 = README 형식 + GitHub 언어 비율 | 글·코드 통합 검색 |
| 수료증·합격확인증 첨부 | **지식 그래프**(Neo4j) + **AI 질문**(Hybrid RAG) |

> 조회는 누구나, 작성·수정·삭제는 관리자 모드(세션 인증 + CSRF + 로그인 시도 제한)에서만.

<br>

## 🏗️ 아키텍처

```mermaid
flowchart LR
    U[브라우저] --> CF[Cloudflare Workers<br/>React SPA]
    U -->|/api| T[Cloudflare Tunnel]
    T --> S[Spring Boot REST API<br/>Ubuntu 홈서버]
    S --> M[(MySQL<br/>원본)]
    S -->|저장 후 비동기 동기화| N[(Neo4j<br/>그래프 + 벡터)]
    S -->|임베딩| V[Voyage AI]
    S -->|답변| C[Claude API]
```

| 결정 | 이유 |
| :--- | :--- |
| **MySQL = 원본, Neo4j = 파생** | 커밋 후 이벤트로 그래프를 맞춘다. 그래프가 실패해도 저장은 안전 |
| 바뀐 조각만 다시 임베딩 | 내용 해시 비교로 외부 API 비용 절감 |
| 프론트·백엔드 분리 배포 | 화면과 서버를 따로 바꾸고 따로 배포 |
| 포트포워딩 없이 Tunnel 공개 | 집 공유기 포트를 열지 않음. 비밀값은 서버 `/etc/myweb.env`에만 |

<br>

## 🔄 전환 과정

```mermaid
flowchart LR
    A[1. 서버 구축<br/>EC2 · Nginx · HTTPS] --> B[2. 운영<br/>MySQL 이관 · RDS 백업]
    B --> C[3. 보안 강화<br/>권한 · Rate Limit]
    C --> D[4. 서비스 확장<br/>매매일지 플랫폼]
    D --> E[5. 아키텍처 전환<br/>포트폴리오 플랫폼]
```

**5단계 — 지금의 myWeb**

| # | 내용 | |
| :---: | :--- | :---: |
| 1 | 로컬 DB 전환 (H2 → MySQL) | ✅ |
| 2 | Flyway 도입 (스키마 버전 관리) | ✅ |
| 3 | Controller → REST API | ✅ |
| 4 | React 프론트엔드 + 포트폴리오 통합 | ✅ |
| 5 | 레거시 SSR · 안 쓰는 도메인 정리 | ✅ |
| 6 | 포트폴리오 콘텐츠 관리 (CRUD, 합격확인증 PDF) | ✅ |
| 7 | Archive 개편 (분류 트리, 라이브 에디터) | ✅ |
| 8 | 자체 호스팅 (Ubuntu 홈서버 + Tunnel) | ✅ |
| 9 | Archive 통합 (Notes + Codebase, 통합 검색) | ✅ |
| 10 | 지식 그래프 (Neo4j 동기화) | ✅ |
| 11 | Hybrid RAG AI 질문 | ✅ |

<details>
<summary><b>1~4단계 상세 (펼치기)</b></summary>

<br>

**1. 서버 구축** — 개발 환경 · H2/JPA · Thymeleaf/Bootstrap · AWS EC2 + 도메인 · Nginx + HTTPS(Let's Encrypt)

**2. 유지보수·운영** — 계층형 구조 · 검색 · 파일 업로드 · MySQL 이관 · RDS 백업 · Spring Security · CI/CD · 로그 관리

**3. 보안 강화** — Service 레이어 권한 검증 · Rate Limiting · XSS/CSRF 방어 · 민감정보 외부화 · 컨트롤러 보안 테스트

**4. 서비스 확장** — 매매일지 CRUD · 실시간 시세(업비트 API) · 뉴스 수집(RSS) + AI 요약 · 번역 비동기 분리

</details>

진행 배경과 결정 기록 → [docs/architecture-migration-log.md](docs/architecture-migration-log.md)

<br>

## 🧰 기술 스택

| 분류 | 기술 |
| :--- | :--- |
| Database | MySQL · Flyway (V1~V14) · Neo4j (벡터·전문 인덱스) |
| Backend | Java 21 · Spring Boot 4 · Spring Data JPA · Spring Security |
| Frontend | React 18 · Vite 6 · CodeMirror 6 · mermaid |
| AI | Voyage AI 임베딩 · Claude API · Hybrid RAG (벡터 + 키워드 + 그래프) |
| 운영 | Ubuntu 홈서버(systemd) · Cloudflare Workers · Cloudflare Tunnel |
| 레거시 (종료) | Thymeleaf · H2 · AWS EC2 · AWS RDS · Nginx |

<br>

## ▶️ 실행하기

준비물: JDK 21 · Node.js 22+ · 로컬 MySQL

```bash
# 1) 로컬 설정 파일 (DB 접속 정보 입력)
cp my-server/src/main/resources/application-local.properties.example \
   my-server/src/main/resources/application-local.properties

# 2) 백엔드 :8081 — 첫 실행 때 Flyway가 스키마를 맞춘다
cd my-server && ./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run

# 3) 프론트엔드 :5173 (새 터미널)
cd frontend && npm install && npm run dev
```

→ http://localhost:5173

<br>

## 📚 문서

| 문서 | 내용 |
| :--- | :--- |
| [architecture-migration-log.md](docs/architecture-migration-log.md) | 전환 기록 (결정 이유 + 진행) |
| [deploy.md](docs/deploy.md) | 배포·운영 절차 |
| [deploy-runbook.md](docs/deploy-runbook.md) | 재배포 · Neo4j · AI 키 설정 |
| [cross-platform-dev.md](docs/cross-platform-dev.md) | macOS · Windows 개발 환경 |
| [study-notes.md](docs/study-notes.md) | 핵심 개념 정리 |
