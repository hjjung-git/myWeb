import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiGet, apiMutate } from '../lib/api.js'
import { useAuth } from '../lib/AuthContext.jsx'
import { splitTech } from '../lib/portfolioApi.js'
import MarkdownView from '../components/MarkdownView.jsx'
import BackButton from '../components/BackButton.jsx'
import FitText from '../components/FitText.jsx'
import RelatedPosts from '../components/RelatedPosts.jsx'
import RelatedSnippets from '../components/RelatedSnippets.jsx'
import LanguageBar from '../components/LanguageBar.jsx'
import { resolveImageSrc } from '../lib/api.js'
import { useActiveSection } from '../lib/ActiveSectionContext.jsx'

// 링크 표시 이름: GitHub 저장소는 'GitHub · 저장소명', 그 외는 주소에서 https:// 를 뗀 값
function linkLabel(url) {
  const gh = url.match(/github\.com\/[^/\s]+\/([^/\s#?]+)/i)
  if (gh) return `GitHub · ${gh[1].replace(/\.git$/, '')}`
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function PortfolioDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const { setActiveId } = useActiveSection()
  const [item, setItem] = useState(null)
  const [error, setError] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setItem(null)
    setError(null)
    apiGet(`/api/portfolio-items/${id}`)
      .then((data) => {
        setItem(data)
        // 위 탭에서 경력(Career)/프로젝트(Projects) 중 이 항목이 속한 쪽을 선택 표시한다.
        setActiveId(data.type === 'EXPERIENCE' ? 'career' : 'projects')
      })
      .catch((err) => setError(err.message))
  }, [id])

  async function handleDelete() {
    setDeleting(true)
    try {
      await apiMutate(`/api/portfolio-items/${id}`, 'DELETE')
      navigate(item?.type === 'EXPERIENCE' ? '/#career' : '/portfolio')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (error) {
    return <p className="status status-error">항목을 불러오지 못했습니다. ({error})</p>
  }

  if (!item) {
    return <p className="status">불러오는 중...</p>
  }

  const isExp = item.type === 'EXPERIENCE'

  const techTags = splitTech(item.techStack)

  return (
    <article className="portfolio-detail" style={{ padding: 'clamp(28px, 5vw, 44px) 0' }}>
      {/* 경력/프로젝트 전체 페이지로 돌아간다 (보던 위치 그대로) */}
      <BackButton
        to={item.type === 'EXPERIENCE' ? '/#career' : '/portfolio'}
        label={item.type === 'EXPERIENCE' ? '경력 목록으로 돌아가기' : '프로젝트 목록으로 돌아가기'}
      />

      {isAdmin && (
        <div className="detail-toolbar">
          <Link to={`/portfolio/${id}/edit`} className="btn-secondary">수정</Link>
          <button type="button" className="btn-danger" onClick={handleDelete} disabled={deleting}>
            삭제
          </button>
        </div>
      )}

      {isExp ? (
        <>
          <span className="portfolio-type">경력 사항</span>
          <h1>{item.title}</h1>
          <dl className="career-info">
            {[
              ['회사명', item.title],
              ['고용형태', item.employmentType],
              ['근무 기간', item.periodText],
              ['부서', item.department],
              ['직급', item.jobRank],
              ['담당 업무', item.detailContent],
              ['퇴직 사유', item.resignationReason],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="career-row">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </>
      ) : (
        <>
          {/* 제목은 한 줄(넘치면 글자를 줄임) → 아래 줄에 [요약·언어 비율 | 작은 썸네일(오른쪽)] */}
          <header className="proj-hero">
            <span className="portfolio-type">프로젝트</span>
            <FitText as="h1" className="proj-hero-title" max={34} min={20}>{item.title}</FitText>
            <div className={`proj-hero-row${item.thumbnailPath ? ' has-thumb' : ''}`}>
              <div className="proj-hero-info">
                {item.summary && (
                  <FitText as="p" className="portfolio-summary proj-hero-summary" max={17} min={14} overflow="wrap">
                    {item.summary}
                  </FitText>
                )}
                <LanguageBar url={item.linkUrl} legend={6} />
              </div>
              {item.thumbnailPath && (
                <img className="proj-hero-thumb" src={resolveImageSrc(item.thumbnailPath)} alt="" />
              )}
            </div>
          </header>

          {/* 명세 — README처럼 길게 늘어놓지 않고 항목별 칸으로 */}
          {(item.periodText || techTags.length > 0 || item.linkUrl) && (
            <dl className="spec-grid">
              {item.periodText && (
                <div className="spec-cell">
                  <dt>기간</dt>
                  <dd>{item.periodText}</dd>
                </div>
              )}
              {item.linkUrl && (
                <div className="spec-cell">
                  <dt>저장소 / 링크</dt>
                  <dd className="spec-links">
                    {/* 링크 칸에 주소를 여러 개 적을 수 있다(공백·쉼표·'·'로 구분) */}
                    {item.linkUrl.split(/[\s,·|]+/).filter((u) => /^https?:\/\//.test(u)).map((u) => (
                      <a key={u} href={u} target="_blank" rel="noreferrer" className="portfolio-link-inline">
                        {linkLabel(u)}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
              {techTags.length > 0 && (
                <div className="spec-cell">
                  <dt>기술 스택</dt>
                  <dd>
                    <span className="portfolio-tech">
                      {techTags.map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          )}
          {item.detailContent ? (
            <MarkdownView>{item.detailContent}</MarkdownView>
          ) : (
            isAdmin && <p className="status">상세 내용이 비어 있습니다. 수정에서 마크다운으로 채워 보세요.</p>
          )}
        </>
      )}

      <RelatedPosts projectId={id} />
      <RelatedSnippets projectId={id} />
    </article>
  )
}

export default PortfolioDetail
