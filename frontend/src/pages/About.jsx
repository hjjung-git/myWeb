// 소개(About) — 홈 맨 위의 메인 카드, 그리고 /about 전용 페이지(전체 소개).
import { Link } from 'react-router-dom'
import SectionPage from '../components/SectionPage.jsx'
import HeroGraph from '../components/HeroGraph.jsx'
import SectionHead from '../components/SectionHead.jsx'

// 카드와 전용 페이지가 같이 쓰는 핵심 사실
const FACTS = [
  { label: '학력', value: '금오공과대학교 컴퓨터공학 · 2027.02 졸업예정' },
  { label: '운영 경험', value: 'AWS RDS MySQL — 배포 · 보안 · 백업/복구 · CI/CD' },
  { label: '확장 중', value: 'Neo4j · 온톨로지 기반 지식그래프' },
  { label: '자격', value: 'SQLD · 정보처리기사 · 리눅스마스터 2급' },
]

// 인적사항 — 항목을 더 넣고 싶으면 여기에만 추가하면 된다.
const PROFILE = [
  { label: '이름', value: '정현진' },
  { label: '학력', value: '금오공과대학교 컴퓨터공학 · 2027.02 졸업예정' },
  { label: '이메일', value: 'jaeroj9@gmail.com', href: 'mailto:jaeroj9@gmail.com' },
  { label: 'GitHub', value: 'github.com/hjjung-git', href: 'https://github.com/hjjung-git' },
]

function ProfileCard() {
  return (
    <div className="about-profile">
      <p className="about-name">정현진</p>
      <p className="about-role">Database Engineer · Data &amp; Backend</p>
      <dl className="profile-list">
        {PROFILE.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              {row.href ? (
                <a href={row.href} target={row.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{row.value}</a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// skip: 인적사항에 이미 있는 항목은 빼고 보여줄 때 쓴다
function Facts({ skip = [] }) {
  return (
    <dl className="hero-facts">
      {FACTS.filter((fact) => !skip.includes(fact.label)).map((fact) => (
        <div key={fact.label} className="hero-fact">
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function About({ full = false }) {
  if (full) {
    return (
      <SectionPage id="about" eyebrow="About" title="소개">
        <ProfileCard />
        <Facts skip={['학력']} />
        <div className="about-text">
          <p className="lede">
            금오공과대학교에서 컴퓨터공학을 전공하며 2027년 2월 졸업을 앞두고 있습니다. AWS RDS MySQL 환경에서
            배포, 보안 설정, 백업/복구, CI/CD 파이프라인 구성까지 데이터베이스 운영의 실제 흐름을 다뤄본 경험이
            있습니다. 최근에는 관계형 데이터베이스 위에서 쌓은 기반을 Neo4j와 온톨로지 기반 지식그래프로 확장하며,
            정형 데이터와 연결 구조를 함께 다루는 엔지니어로 성장하고 있습니다.
          </p>
          <p className="lede">
            데이터베이스를 안정적으로 운영하는 것을 기본으로, 현장의 낯선 업무와 제약을 빠르게 파악해 데이터
            모델과 구현으로 옮기는 일에 강점을 쌓고 있습니다. 현장실습에서는 사내 폐쇄망의 민감한 내부 데이터를
            다루며 온톨로지를 설계하고, 배관 도면을 인식해 기준 목록과 대조하는 도구(IsoFlow)를 직접
            개발했습니다. 개인적으로는 Claude API 기반 멀티세션 협업 도구(RallyPoint)를 만들며, 기존
            프레임워크를 비교·검토해 필요한 곳에 직접 구현하는 판단력도 기르고 있습니다.
          </p>
        </div>
        <div className="hero-cta">
          <Link to="/skills" className="btn-secondary">기술 스택과 경험 →</Link>
          <Link to="/portfolio" className="btn-secondary">프로젝트 →</Link>
          <Link to="/archive" className="btn-primary">Archive 둘러보기 →</Link>
        </div>
      </SectionPage>
    )
  }

  return (
    <div id="about">
      {/* 첫 화면 — 헤더를 뺀 화면 전체를 쓴다. 스크롤하면 아래에서 소개와 Overview가 이어진다. */}
      <section className="hero-screen">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-role">DATABASE ENGINEER · DATA &amp; BACKEND</p>
            <h1>정현진</h1>
            <p className="tagline">
              오늘의 데이터를 지키고, 내일의 지식을 연결합니다. 안정적인 데이터베이스 운영 위에
              그래프와 AI를 잇는 엔지니어를 지향합니다.
            </p>
            <div className="hero-cta">
              <Link to="/archive" className="btn-primary">Archive 둘러보기 →</Link>
              <Link to="/portfolio" className="btn-secondary">프로젝트 보기</Link>
            </div>
          </div>
          <HeroGraph />
        </div>
        <a className="hero-scroll" href="#intro" aria-label="아래로 스크롤" onClick={(e) => {
          e.preventDefault()
          document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth' })
        }}>
          <span>Scroll</span>
          <i aria-hidden="true" />
        </a>
      </section>

      <section id="intro" className="portfolio-section about-intro">
        <SectionHead eyebrow="About" title="소개" to="/about" linkLabel="소개 더 보기 →" />
        <div className="about-grid">
          <ProfileCard />
          <div className="about-statement">
            <p className="about-statement-text">
              금오공과대학교에서 컴퓨터공학을 전공하며 2027년 2월 졸업을 앞두고 있습니다. AWS RDS MySQL 환경에서
              배포, 보안 설정, 백업/복구, CI/CD 파이프라인 구성까지 데이터베이스 운영의 실제 흐름을 다뤄본 경험이
              있고, 최근에는 그 기반을 Neo4j와 온톨로지 기반 지식그래프로 확장하고 있습니다.
            </p>
            <Facts skip={['학력']} />
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
