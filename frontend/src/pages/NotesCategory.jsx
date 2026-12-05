import { useMemo } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { buildTree, categoryLink, countPosts, filterPathFrom, findNode, pathOf, postsUnder } from '../lib/archiveTree.js'
import { resolveImageSrc } from '../lib/api.js'

const PREVIEW = 6 // 하위 분류마다 미리 보여 줄 글 수

// 대분류별 표지 색 — 그림 없는 글의 대신 표지(아래 Thumb)에 쓴다. 목록에 없는 대분류는 회색.
const COVER_COLOR = {
  CS: '#0f6656', Database: '#2f6fb5', 'Graph DB': '#2f6fb5', AI: '#6f4aa8', Language: '#0e7490',
  Backend: '#4d7c0f', Frontend: '#c2410c', DevOps: '#a16207', Tools: '#5f6965', Experience: '#b23b3b', ETC: '#b07d12',
}

// 글 썸네일 — 글의 요약 그림(서버가 thumbnail로 내려 줌).
// 그림이 없는 글은 [대분류 색 띠 + 제목 + 분류]로 만든 표지를 대신 보여 준다.
// 개념 글이 아닌 기록(시험 준비, 실습 경험)은 그림이 있어도 표지로 통일한다.
const COVER_ONLY = new Set(['토익스피킹', '한국전력기술'])

export function Thumb({ src, title, path }) {
  if (src && !COVER_ONLY.has(path[1])) return <img className="cat-thumb" src={resolveImageSrc(src)} alt="" loading="lazy" />
  return (
    <span className="cat-thumb cat-cover" style={{ '--c': COVER_COLOR[path[0]] ?? '#5f6965' }} aria-hidden="true">
      <b>{title}</b>
      <small>{path.slice(1).join(' › ') || path[0]}</small>
    </span>
  )
}

// 글 한 줄 — [썸네일 | 제목 / 분류 경로]
function PostRow({ post }) {
  const path = pathOf(post)
  return (
    <li>
      <Link to={`/archive/${post.id}`} className="cat-row">
        <Thumb src={post.thumbnail} title={post.title} path={path} />
        <span className="cat-row-text">
          <span className="cat-row-title">{post.title}</span>
          <span className="cat-row-path">{path.join(' › ')}</span>
        </span>
      </Link>
    </li>
  )
}

// 미리보기 카드 — [썸네일 / 제목]
function PostCard({ post }) {
  const path = pathOf(post)
  return (
    <li>
      <Link to={`/archive/${post.id}`} className="cat-card">
        <Thumb src={post.thumbnail} title={post.title} path={path} />
        <span className="cat-card-title">{post.title}</span>
      </Link>
    </li>
  )
}

export function CategoryHead({ trail, title, count, unit = '편' }) {
  return (
    <header className="cat-head">
      <p className="archive-breadcrumb">
        <Link to="/archive">Archive</Link>
        {trail.map(({ name, to }) => (
          <span key={to}>
            {' › '}
            <Link to={to}>{name}</Link>
          </span>
        ))}
      </p>
      <h1 className="cat-title">
        {title}
        <em className="cat-count">
          {count}
          {unit}
        </em>
      </h1>
    </header>
  )
}

// Notes 분류 홈 — /notes(전체), /notes?category=CS(&sub=기초&minor=재귀)
//  · 하위 분류가 있으면: 하위 분류마다 [이름 · 글 수 · 전체 보기] + 미리보기 카드 최대 6개
//  · 하위 분류가 없으면(맨 아래 분류): 글을 썸네일과 함께 한 줄씩 모두 나열
function NotesCategory() {
  const { posts, indexError } = useOutletContext()
  const [searchParams] = useSearchParams()
  const path = filterPathFrom(searchParams)
  const tree = useMemo(() => (posts ? buildTree(posts) : []), [posts])
  const node = posts ? findNode(tree, path) : null

  if (indexError) return <p className="status status-error">글 목록을 불러오지 못했습니다. ({indexError})</p>
  if (!posts) return <p className="status">불러오는 중...</p>
  if (!node) return <p className="status">없는 분류입니다.</p>

  const trail = [{ name: 'Notes', to: categoryLink() }, ...path.slice(0, -1).map((name, i) => ({ name, to: categoryLink(...path.slice(0, i + 1)) }))]
  const total = countPosts(node)

  return (
    <section className="cat-page">
      <CategoryHead trail={path.length ? trail : []} title={path.length ? node.name : 'Notes'} count={total} />

      {node.children.length === 0 && (
        <ul className="cat-list">
          {node.posts.map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </ul>
      )}

      {node.children.length > 0 && (
        <>
          {node.posts.length > 0 && (
            <div className="cat-section">
              <div className="cat-section-head">
                <h2>바로 아래 글</h2>
                <em>{node.posts.length}</em>
              </div>
              <ul className="cat-list">
                {node.posts.map((post) => (
                  <PostRow key={post.id} post={post} />
                ))}
              </ul>
            </div>
          )}
          {node.children.map((child) => {
            const all = postsUnder(child)
            const to = categoryLink(...child.path)
            return (
              <div key={child.name} className="cat-section">
                <div className="cat-section-head">
                  <h2>
                    <Link to={to}>{child.name}</Link>
                  </h2>
                  <em>{all.length}</em>
                  {child.children.length > 0 && (
                    <span className="cat-subnames">{child.children.map((c) => c.name).join(' · ')}</span>
                  )}
                  <Link to={to} className="cat-more">
                    전체 보기 →
                  </Link>
                </div>
                <ul className="cat-grid">
                  {all.slice(0, PREVIEW).map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </ul>
              </div>
            )
          })}
        </>
      )}
    </section>
  )
}

export default NotesCategory
