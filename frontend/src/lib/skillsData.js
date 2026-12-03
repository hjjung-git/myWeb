// Skills 화면·한눈에 보기의 기술 목록. 기술을 쓴 "프로젝트"는 프로젝트의 기술 스택 태그와 이름이 같으면 자동으로 연결된다.
// 꼭 보여 줄 기술만 둔다(Database Engineer 기준). evidence에는 프로젝트로 남기기 어려운 경험을 한두 문장으로 적는다.
export const SKILL_GROUPS = [
  { name: 'Database', tags: ['MySQL', 'SQL', 'Flyway', 'AWS RDS MySQL'] },
  { name: 'Graph DB', tags: ['Neo4j', 'Cypher', '지식 그래프'] },
  { name: 'Backend & Infra', tags: ['Java', 'Spring Boot', 'Linux'] },
  { name: 'AI', tags: ['Hybrid RAG', 'Claude API'] },
  { name: 'Language', tags: ['Python', 'JavaScript', 'TypeScript'] },
]

export const EVIDENCE = {
  MySQL: 'Ubuntu 홈서버에 직접 설치한 MySQL을 운영합니다. 매일 새벽 자동 백업(14일 보관)과 배포 전 백업, 포트 개방 없는 Cloudflare Tunnel 공개, 서버 환경 파일로만 관리하는 비밀값까지 직접 구성했습니다.',
  'AWS RDS MySQL': 'AWS RDS MySQL 환경에서 보안 그룹으로 접근을 제한하고, 자동 백업과 스냅샷 복원, GitHub Actions 배포 자동화까지 다뤘습니다.',
  Flyway: '기존 스키마를 baseline(V1)으로 인정하고 ddl-auto=validate로 바꾼 뒤, 이후 변경을 V14까지 마이그레이션 파일로 관리합니다.',
  Neo4j: 'Archive의 글·코드·프로젝트·기술을 Neo4j 그래프로 자동 동기화합니다. MySQL이 원본이고 그래프는 언제든 다시 만들 수 있는 파생 데이터입니다.',
  '지식 그래프': '글·코드·프로젝트·기술·분류를 노드와 관계로 잇고, Archive의 지식 그래프 보기에서 누구나 읽기 전용으로 볼 수 있습니다.',
  Linux: 'Ubuntu Server 홈서버를 직접 설치하고 systemd·방화벽·SSH 키 로그인으로 운영합니다.',
  'Hybrid RAG': '벡터 검색과 전문 검색을 RRF로 합치고 그래프로 문맥을 넓혀, Archive 자료만 근거로 출처와 함께 답하는 AI 질문을 만들었습니다.',
}
