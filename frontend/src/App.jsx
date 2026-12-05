import { useEffect, useLayoutEffect, useRef } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext.jsx'
import { ThemeProvider } from './lib/ThemeContext.jsx'
import { ActiveSectionProvider } from './lib/ActiveSectionContext.jsx'
import SettingsMenu from './components/SettingsMenu.jsx'
import PatchNotesButton from './components/PatchNotesButton.jsx'
import FloatingNav from './components/FloatingNav.jsx'
import TabNav from './components/TabNav.jsx'
import SiteSwitch from './components/SiteSwitch.jsx'
import AreaLogo from './components/AreaLogo.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import ServerStatus from './components/ServerStatus.jsx'
import { useDataEpoch } from './lib/serverStatus.js'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Skills from './pages/Skills.jsx'
import PortfolioList from './pages/PortfolioList.jsx'
import Educations from './pages/Educations.jsx'
import Certifications from './pages/Certifications.jsx'
import PortfolioDetail from './pages/PortfolioDetail.jsx'
import PortfolioForm from './pages/PortfolioForm.jsx'
import CertificationDetail from './pages/CertificationDetail.jsx'
import CertificationForm from './pages/CertificationForm.jsx'
import EducationDetail from './pages/EducationDetail.jsx'
import EducationForm from './pages/EducationForm.jsx'
import ArchiveLayout from './pages/ArchiveLayout.jsx'
import ArchiveHome from './pages/ArchiveHome.jsx'
import ArchiveDetail from './pages/ArchiveDetail.jsx'
import ArchiveForm from './pages/ArchiveForm.jsx'
import NotesCategory from './pages/NotesCategory.jsx'
import CodebaseTopic from './pages/CodebaseTopic.jsx'
import CodebaseDetail from './pages/CodebaseDetail.jsx'
import CodebaseForm from './pages/CodebaseForm.jsx'
import NotFound from './pages/NotFound.jsx'
import PatchNotes from './pages/PatchNotes.jsx'
import './App.css'

// 주소의 깊이 — "/"=0, "/archive"·"/portfolio"=1, "/portfolio/3"·"/archive/new"=2 …
// 깊어지면 "들어간다"(확대되며 나타남), 얕아지면 "돌아온다"(축소되며 제자리로)로 보고 html에 표시해 둔다(CSS가 이걸로 애니메이션을 고른다).
const depthOf = (pathname) => pathname.split('/').filter(Boolean).length

function App() {
  const location = useLocation()
  const prevPath = useRef(location.pathname)
  useLayoutEffect(() => {
    const before = depthOf(prevPath.current)
    const after = depthOf(location.pathname)
    document.documentElement.dataset.nav = after > before ? 'forward' : after < before ? 'back' : 'same'
    prevPath.current = location.pathname
  }, [location.pathname])

  // 헤더 높이를 CSS 변수로 알려 준다 — 메인 화면이 "헤더를 뺀 화면 전체"를 딱 채우도록 (창 크기가 바뀌어도 따라감).
  useEffect(() => {
    const header = document.querySelector('.site-header')
    if (!header) return undefined
    const sync = () => document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  // 스크롤바를 뺀 화면 폭을 --vw로 알려 준다 — 화면 전체 폭으로 펼치는 곳(메인 첫 화면, Archive)이
  // 스크롤바 폭(100vw에는 포함됨)만큼 오른쪽으로 치우치지 않게 한다.
  useEffect(() => {
    const root = document.documentElement
    const sync = () => root.style.setProperty('--vw', `${root.clientWidth}px`)
    sync()
    window.addEventListener('resize', sync)
    const observer = new ResizeObserver(sync)
    observer.observe(root)
    return () => {
      window.removeEventListener('resize', sync)
      observer.disconnect()
    }
  }, [])

  // 브라우저 탭 이름 — 영역마다 다르게(공유·북마크·탭이 여러 개일 때 구분되게)
  useEffect(() => {
    const p = location.pathname
    const area = [
      [/^\/about/, 'About'], [/^\/skills/, 'Skills'], [/^\/portfolio/, 'Projects'],
      [/^\/educations/, '교육'], [/^\/certifications/, '어학·자격증'],
      [/^\/(archive|codebase|notes)/, 'Archive'],
    ].find(([re]) => re.test(p))?.[1]
    document.title = area ? `${area} · 정현진` : '정현진 — 포트폴리오 · Archive'
  }, [location.pathname])

  // Codebase는 Archive 안(오른쪽 사이드바)으로 들어갔으므로 헤더 로고는 둘 다 Archive 홈으로 간다.
  const areaName = /^\/(archive|codebase|notes)/.test(location.pathname) ? 'archive' : null
  // Codebase 작성·수정 화면만 넓은 폭(홈과 같은 1240px)을 쓴다.
  // 집 서버와 다시 연결되면 값이 바뀌어 화면(Routes)을 새로 그린다 → 사본 대신 최신 데이터를 다시 불러온다
  const dataEpoch = useDataEpoch()
  const wideMain = location.pathname === '/' || /^\/codebase\/(new|\d+\/edit)$/.test(location.pathname)

  return (
    <ThemeProvider>
      <AuthProvider>
        <ActiveSectionProvider>
          <ScrollManager />
          <div className="site" data-home={location.pathname === '/' ? '' : undefined}>
            <header className="site-header">
              <div className="header-left">
                <Link to="/" className="brand">myWeb</Link>
                <SiteSwitch />
                {/* Archive·Codebase에서는 같은 자리(헤더)에 그 영역 홈으로 가는 로고 */}
                {areaName && <AreaLogo area={areaName} />}
              </div>
              <TabNav />
              <div className="header-actions">
                <PatchNotesButton />
                <SettingsMenu />
              </div>
            </header>

            <main className={`site-main${wideMain ? ' site-main--home' : ''}`}>
              <Routes key={dataEpoch}>
                <Route path="/" element={<Home />} />
                {/* 영역별 전용 페이지 — 홈은 각 영역의 Overview, 자세한 내용은 여기 */}
                <Route path="/about" element={<About full />} />
                <Route path="/skills" element={<Skills full />} />
                <Route path="/portfolio" element={<PortfolioList full part="projects" />} />
                <Route path="/portfolio/new" element={<PortfolioForm />} />
                <Route path="/portfolio/:id" element={<PortfolioDetail />} />
                <Route path="/portfolio/:id/edit" element={<PortfolioForm />} />
                <Route path="/educations" element={<Educations full />} />
                <Route path="/educations/new" element={<EducationForm />} />
                <Route path="/educations/:id" element={<EducationDetail />} />
                <Route path="/educations/:id/edit" element={<EducationForm />} />
                <Route path="/certifications" element={<Certifications full />} />
                <Route path="/certifications/new" element={<CertificationForm />} />
                <Route path="/certifications/:id" element={<CertificationDetail />} />
                <Route path="/certifications/:id/edit" element={<CertificationForm />} />
                {/* Archive — [Notes 트리 | 가운데 | Codebase 트리] 공통 레이아웃. 홈(통합 검색)·글·코드가 가운데에 열린다.
                    작성/수정은 넓은 편집 화면으로 레이아웃 밖에 둔다. */}
                <Route element={<ArchiveLayout />}>
                  <Route path="/archive" element={<ArchiveHome />} />
                  <Route path="/archive/:id" element={<ArchiveDetail />} />
                  <Route path="/codebase/:id" element={<CodebaseDetail />} />
                  <Route path="/notes" element={<NotesCategory />} />
                  <Route path="/codebase" element={<CodebaseTopic />} />
                </Route>
                <Route path="/archive/new" element={<ArchiveForm />} />
                <Route path="/archive/:id/edit" element={<ArchiveForm />} />
                {/* Codebase 따로의 메인 화면은 없다 — 검색·둘러보기는 모두 Archive 홈에서(옛 링크는 홈으로) */}
                <Route path="/codebase/new" element={<CodebaseForm />} />
                <Route path="/codebase/:id/edit" element={<CodebaseForm />} />
                <Route path="/patch-notes" element={<PatchNotes />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <SiteFooter />
            <FloatingNav />
            <ServerStatus />
          </div>
        </ActiveSectionProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
