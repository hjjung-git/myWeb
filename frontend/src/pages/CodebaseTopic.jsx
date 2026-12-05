import { useMemo } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { groupByCategory, languagesOf, NO_CATEGORY, topicLink } from '../lib/codebase.js'
import { languageColor } from '../lib/github.js'
import { CategoryHead } from './NotesCategory.jsx'

const PREVIEW = 6

function Langs({ snippet }) {
  return (
    <span className="cat-langs">
      {languagesOf(snippet).map((l) => (
        <span key={l} className="cb-badge">
          <i style={{ background: languageColor(l) }} />
          {l}
        </span>
      ))}
    </span>
  )
}

// 코드 썸네일 — 첫 코드 블록의 앞 몇 줄(서버가 preview로 내려 줌)을 작은 편집기 모양으로. 왼쪽 띠는 첫 언어 색.
function CodeThumb({ snippet }) {
  const lang = languagesOf(snippet)[0]
  return (
    <span className="cat-thumb code-thumb" aria-hidden="true">
      <i style={{ background: languageColor(lang) }} />
      <code>{snippet.preview ?? snippet.title}</code>
    </span>
  )
}

// 코드 한 줄 — [썸네일 | 제목 / 한 줄 설명 | 언어]
function SnippetRow({ snippet }) {
  return (
    <li>
      <Link to={`/codebase/${snippet.id}`} className="cat-row cat-row--code">
        <CodeThumb snippet={snippet} />
        <span className="cat-row-text">
          <span className="cat-row-title">{snippet.title}</span>
          {snippet.description && <span className="cat-row-desc">{snippet.description}</span>}
        </span>
        <Langs snippet={snippet} />
      </Link>
    </li>
  )
}

function SnippetCard({ snippet }) {
  return (
    <li>
      <Link to={`/codebase/${snippet.id}`} className="cat-card cat-card--code">
        <CodeThumb snippet={snippet} />
        <span className="cat-card-title">{snippet.title}</span>
        <Langs snippet={snippet} />
      </Link>
    </li>
  )
}

// Codebase 주제 홈 — /codebase(전체: 주제마다 미리보기 6개 + 전체 보기), /codebase?topic=SQL 쿼리(그 주제 전부)
function CodebaseTopic() {
  const { snippets, snippetError } = useOutletContext()
  const [searchParams] = useSearchParams()
  const topic = searchParams.get('topic')
  const groups = useMemo(() => groupByCategory(snippets ?? []), [snippets])

  if (snippetError) return <p className="status status-error">코드 목록을 불러오지 못했습니다. ({snippetError})</p>
  if (!snippets) return <p className="status">불러오는 중...</p>

  if (topic) {
    const items = groups.find((g) => g.category === topic)?.items ?? []
    return (
      <section className="cat-page">
        <CategoryHead trail={[{ name: 'Codebase', to: topicLink() }]} title={topic} count={items.length} unit="개" />
        {items.length === 0 && <p className="status">이 주제의 코드가 아직 없습니다.</p>}
        <ul className="cat-list">
          {items.map((s) => (
            <SnippetRow key={s.id} snippet={s} />
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section className="cat-page">
      <CategoryHead trail={[]} title="Codebase" count={snippets.length} unit="개" />
      {groups.map(({ category, items }) => (
        <div key={category} className="cat-section">
          <div className="cat-section-head">
            <h2>
              <Link to={topicLink(category === NO_CATEGORY ? NO_CATEGORY : category)}>{category}</Link>
            </h2>
            <em>{items.length}</em>
            <Link to={topicLink(category)} className="cat-more">
              전체 보기 →
            </Link>
          </div>
          <ul className="cat-grid cat-grid--code">
            {items.slice(0, PREVIEW).map((s) => (
              <SnippetCard key={s.id} snippet={s} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

export default CodebaseTopic
