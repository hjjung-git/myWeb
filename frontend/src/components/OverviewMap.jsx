import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SectionHead from './SectionHead.jsx'
import { apiGet } from '../lib/api.js'
import { SKILL_GROUPS } from '../lib/skillsData.js'
import { fetchProjectsWithTech, postsAbout, projectsUsing, splitTech } from '../lib/portfolioApi.js'
import { forceLayout } from '../lib/forceLayout.js'

// 포트폴리오 한눈에 보기 — 나 ─ 기술 분야 ─ 기술 ─ 프로젝트 ─ Archive 분류를 하나의 그래프로 보여 준다.
// 선은 실제 연결만 쓴다(Skills 관계 보기와 같은 규칙).
//  · 기술 ─ 프로젝트: 프로젝트 기술 스택에 그 기술이 있을 때
//  · 기술 ─ 분류: 그 분류의 글이 그 기술과 이어졌을 때(관련 기술 또는 제목·분류 이름 일치)
//  · 프로젝트 ─ 분류: 그 분류의 글이 '관련 프로젝트'로 그 프로젝트를 골랐을 때
// 배치는 힘 기반(같은 입력이면 같은 그림), 노드에 마우스를 올리면 이웃만 밝게 보인다.
const W = 1100
const H = 640
const PAD = 70
const MAX_CATS = 6

const clip = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text)
const shortTitle = (title) => clip(title.split(/\s+[—–-]\s+/)[0], 22)

function OverviewMap() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [hover, setHover] = useState(null)

  useEffect(() => {
    Promise.all([
      fetchProjectsWithTech().catch(() => []),
      apiGet('/api/posts/index').catch(() => []),
    ]).then(([projects, posts]) => setData({ projects, posts }))
  }, [])

  const model = useMemo(() => {
    if (!data) return null
    const { projects, posts } = data
    const nodes = [{ id: 'me', kind: 'me', label: '정현진', to: '/about' }]
    const links = []
    const link = (a, b) => links.push({ source: a, target: b })

    SKILL_GROUPS.forEach((g, gi) => {
      const gid = `g:${g.name}`
      nodes.push({ id: gid, kind: 'group', label: g.name, group: gi, to: '/skills' })
      link('me', gid)
      g.tags.forEach((tag) => {
        const sid = `s:${tag}`
        nodes.push({ id: sid, kind: 'skill', label: tag, group: gi, to: `/skills?skill=${encodeURIComponent(tag)}` })
        link(gid, sid)
      })
    })
    const tags = SKILL_GROUPS.flatMap((g) => g.tags)

    projects.forEach((p) => {
      const pid = `p:${p.id}`
      nodes.push({ id: pid, kind: 'project', label: shortTitle(p.title), title: p.title, to: `/portfolio/${p.id}` })
      link('me', pid)
      tags.forEach((tag) => {
        if (projectsUsing(tag, [p]).length > 0) link(pid, `s:${tag}`)
      })
    })

    const catMap = new Map()
    posts.forEach((post) => {
      const name = post.category || '미분류'
      if (!catMap.has(name)) catMap.set(name, [])
      catMap.get(name).push(post)
    })
    ;[...catMap.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, MAX_CATS)
      .forEach(([name, list]) => {
        const cid = `c:${name}`
        nodes.push({ id: cid, kind: 'cat', label: name, count: list.length, to: '/archive' })
        let linked = false
        tags.forEach((tag) => {
          if (postsAbout(tag, list).length > 0) {
            link(cid, `s:${tag}`)
            linked = true
          }
        })
        projects.forEach((p) => {
          if (list.some((post) => splitTech(post.relatedProjectIds).includes(String(p.id)))) {
            link(cid, `p:${p.id}`)
            linked = true
          }
        })
        if (!linked) link(cid, 'me')
      })

    // 배치 → 나를 가운데로 옮기고 그림 크기에 맞춘다
    const pos = forceLayout(nodes, links, { iterations: 400, size: 1000 })
    const me = pos.get('me')
    const pts = nodes.map((n) => ({ x: pos.get(n.id).x - me.x, y: pos.get(n.id).y - me.y }))
    const rx = Math.max(...pts.map((p) => Math.abs(p.x)), 1)
    const ry = Math.max(...pts.map((p) => Math.abs(p.y)), 1)
    const sx = (W / 2 - PAD) / rx
    const sy = (H / 2 - PAD + 10) / ry
    nodes.forEach((n, i) => {
      n.x = W / 2 + pts[i].x * sx
      n.y = H / 2 + pts[i].y * sy
    })
    // 겹침 풀기 — 글자까지 포함한 대략의 크기만큼 서로 떨어뜨린다(나는 가운데에 고정)
    const room = (n) => (n.kind === 'me' ? 60 : n.kind === 'group' ? 48 : n.kind === 'skill' ? 34 : 42)
    for (let it = 0; it < 120; it++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = (b.x - a.x) / 1.6 // 글자가 가로로 길어서 가로 간격을 더 둔다
          const dy = b.y - a.y
          const d = Math.hypot(dx, dy) || 0.01
          const need = room(a) + room(b)
          if (d >= need) continue
          const push = (need - d) / 2
          const ux = (dx / d) * 1.6
          const uy = dy / d
          if (a.kind !== 'me') { a.x -= ux * push; a.y -= uy * push }
          if (b.kind !== 'me') { b.x += ux * push; b.y += uy * push }
        }
      }
      nodes.forEach((n) => {
        n.x = Math.min(W - PAD, Math.max(PAD, n.x))
        n.y = Math.min(H - 40, Math.max(36, n.y))
      })
    }
    const byId = new Map(nodes.map((n) => [n.id, n]))
    const neighbors = new Map(nodes.map((n) => [n.id, new Set([n.id])]))
    links.forEach((l) => {
      neighbors.get(l.source).add(l.target)
      neighbors.get(l.target).add(l.source)
    })
    return { nodes, links: links.map((l) => ({ a: byId.get(l.source), b: byId.get(l.target) })), neighbors }
  }, [data])

  const near = hover && model ? model.neighbors.get(hover) : null
  const dim = (id) => (near && !near.has(id) ? ' is-dim' : '')
  const go = (n) => () => navigate(n.to)
  const key = (n) => (ev) => ev.key === 'Enter' && navigate(n.to)

  return (
    <section id="overview" className="portfolio-section overview-section">
      <SectionHead eyebrow="Overview" title="한눈에 보기" to="/skills" linkLabel="기술별 관계 보기 →" />
      {!model && <p className="status">불러오는 중...</p>}
      {model && (
        <figure className="overview-map ovg">
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="나, 기술, 프로젝트, Archive 분류의 연결 그래프">
            <g className="ovg-edges">
              {model.links.map(({ a, b }, i) => (
                <line
                  key={i}
                  className={`ovg-edge${near && near.has(a.id) && near.has(b.id) && (a.id === hover || b.id === hover) ? ' is-on' : dim(a.id) || dim(b.id) ? ' is-dim' : ''}`}
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                />
              ))}
            </g>
            {model.nodes.map((n) => (
              <g
                key={n.id}
                className={`ovg-node ovg-${n.kind}${n.group !== undefined ? ` ovg-c${n.group}` : ''}${dim(n.id)}`}
                transform={`translate(${n.x} ${n.y})`}
                tabIndex={0}
                role="link"
                aria-label={n.title || n.label}
                onClick={go(n)}
                onKeyDown={key(n)}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
              >
                {n.title && <title>{n.title}</title>}
                {n.kind === 'me' && <circle r="34" />}
                {n.kind === 'group' && <circle r="20" />}
                {n.kind === 'skill' && <circle r="8" />}
                {n.kind === 'project' && <rect x="-14" y="-14" width="28" height="28" rx="7" />}
                {n.kind === 'cat' && <rect x="-11" y="-11" width="22" height="22" rx="3" transform="rotate(45)" />}
                {n.kind === 'me' ? (
                  <text y="5" textAnchor="middle">{n.label}</text>
                ) : (
                  <text y={n.kind === 'group' ? 38 : n.kind === 'skill' ? 24 : 32} textAnchor="middle">
                    {n.label}
                    {n.kind === 'cat' ? ` · ${n.count}` : ''}
                  </text>
                )}
              </g>
            ))}
          </svg>
          <figcaption>
            <span className="ovg-key"><i className="ovg-k-group" />기술 분야</span>
            <span className="ovg-key"><i className="ovg-k-skill" />기술</span>
            <span className="ovg-key"><i className="ovg-k-project" />프로젝트</span>
            <span className="ovg-key"><i className="ovg-k-cat" />Archive 분류(글 수)</span>
            <span className="ovg-note">선은 실제 연결 — 프로젝트 기술 스택과 Archive 글의 관련 기술·프로젝트. 노드를 누르면 이동합니다.</span>
          </figcaption>
        </figure>
      )}
    </section>
  )
}

export default OverviewMap
