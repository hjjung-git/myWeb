// Skills 화면의 기술 목록. 기술을 쓴 "프로젝트"는 프로젝트의 기술 스택 태그와 이름이 같으면 자동으로 연결된다.
// evidence에는 프로젝트로 남기기 어려운 경험을 직접 적는다 (기술 이름 → 한두 문장). 없으면 생략해도 된다.
// 그룹은 Database Engineer 기준으로 DB → 그래프 → 서버·운영 → AI → 언어 → 일하는 방식 순서.
export const SKILL_GROUPS = [
  {
    name: 'Database',
    tags: ['MySQL', 'SQL', 'AWS RDS MySQL', 'Flyway', '백업/복구', '보안 설정'],
  },
  {
    name: 'Graph DB & 지식 그래프',
    tags: ['Neo4j', 'Cypher', 'APOC', '지식 그래프', '온톨로지 설계', 'RDF/OWL (학습중)'],
  },
  {
    name: 'Backend & Infra',
    tags: ['Java', 'Spring Boot', 'Linux', 'Cloudflare', 'CI/CD'],
  },
  {
    name: 'AI 활용',
    tags: ['Hybrid RAG', 'Claude API', '오케스트레이션 자동화', '에이전트 가드레일'],
  },
  {
    name: 'Language',
    tags: ['Python', 'JavaScript', 'TypeScript', 'C/C++'],
  },
  {
    name: '일하는 방식',
    tags: ['낯선 도메인 빠른 학습', '민감 데이터 취급', '요구사항 → 데이터 모델링', 'Human-in-the-loop 설계'],
  },
]

export const EVIDENCE = {
  MySQL: 'Ubuntu 홈서버에 직접 설치한 MySQL을 운영하고 있습니다. 스키마는 Flyway로 V1~V14까지 버전 관리합니다.',
  'AWS RDS MySQL': 'AWS RDS MySQL 환경에서 배포, 보안 설정, 백업/복구, CI/CD 파이프라인 구성까지 데이터베이스 운영 흐름 전반을 다뤘습니다.',
  Flyway: '기존 스키마를 baseline(V1)으로 인정하고 ddl-auto=validate로 바꾼 뒤, 이후 변경을 마이그레이션 파일로 관리합니다.',
  '백업/복구': '홈서버 MySQL을 매일 새벽 자동 백업해 14일 보관하고, 배포 전에도 백업합니다. AWS RDS에서는 자동 스냅샷 복원까지 해 봤습니다.',
  '보안 설정': '포트 개방 없이 Cloudflare Tunnel로 공개하고, SSH는 키 로그인만 허용하며, 비밀값은 서버 환경 파일로만 관리합니다. AWS RDS에서는 보안 그룹으로 접근을 제한했습니다.',
  'CI/CD': 'AWS 운영 시절 GitHub Actions로 배포를 자동화했고, 지금은 push하면 프론트가 Cloudflare에서 자동 빌드·배포됩니다.',
  Neo4j: 'Archive의 글·코드·프로젝트·기술을 Neo4j 그래프로 자동 동기화합니다. MySQL이 원본이고 그래프는 언제든 다시 만들 수 있는 파생 데이터입니다.',
  '지식 그래프': '글·코드·프로젝트·기술·분류를 노드와 관계로 잇고, 누구나 Archive의 지식 그래프 보기에서 읽기 전용으로 볼 수 있습니다.',
  '온톨로지 설계': '사내 폐쇄망에서 처음 접한 도메인의 내부 데이터를 다루며 온톨로지를 설계했습니다.',
  Linux: 'Ubuntu Server 홈서버를 직접 설치하고 systemd·방화벽·SSH 키 로그인으로 운영합니다.',
  'Hybrid RAG': '벡터 검색과 전문 검색을 RRF로 합치고 그래프로 문맥을 넓혀, Archive 자료만 근거로 출처와 함께 답하는 AI 질문을 만들었습니다.',
  '오케스트레이션 자동화': '현장실습에서 사내 AI 코딩 세션 3개를 병렬로 돌리고, 작업 지시·검수·병합을 맡아 혼자 개발했습니다.',
  '민감 데이터 취급': '사내 폐쇄망에서 외부 유출이 금지된 내부 데이터를 다뤘습니다.',
  '낯선 도메인 빠른 학습': '처음 접하는 현장 도메인의 업무와 제약을 파악해 데이터 모델과 구현으로 옮긴 경험이 있습니다.',
}
