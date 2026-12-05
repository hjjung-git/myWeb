// 지식 그래프용 배치 — forceLayout과 같은 힘 기반이지만, 연결 요소마다 따로 배치한다.
// 서로 이어지지 않은 덩어리(연결 요소)는 따로 배치한 뒤 큰 것부터 나란히 붙인다 — 작은 섬이 멀리 떨어져 화면을 낭비하지 않게.
// 노드 수백 개 이하라 O(n²) 반복으로 충분하다. 같은 입력이면 같은 결과(난수 없음).
export function graphLayout(nodes, links, { iterations = 300, spacing = 1 } = {}) {
  const index = new Map(nodes.map((node, i) => [node.id, i]))
  const edges = links
    .map((l) => [index.get(l.source), index.get(l.target)])
    .filter(([a, b]) => a !== undefined && b !== undefined && a !== b)

  // 연결 요소 나누기
  const adj = nodes.map(() => [])
  edges.forEach(([a, b]) => {
    adj[a].push(b)
    adj[b].push(a)
  })
  const comp = new Array(nodes.length).fill(-1)
  const groups = []
  nodes.forEach((_, s) => {
    if (comp[s] !== -1) return
    const g = [s]
    comp[s] = groups.length
    for (let q = 0; q < g.length; q++) {
      for (const t of adj[g[q]]) {
        if (comp[t] === -1) {
          comp[t] = groups.length
          g.push(t)
        }
      }
    }
    groups.push(g)
  })

  // 덩어리마다 배치 → 경계 상자
  const pos = new Array(nodes.length)
  const boxes = groups.map((g) => {
    const local = new Map(g.map((v, i) => [v, i]))
    const ge = edges.filter(([a]) => local.has(a)).map(([a, b]) => [local.get(a), local.get(b)])
    const p = layoutOne(g.length, ge, iterations, spacing)
    const xs = p.map((v) => v.x)
    const ys = p.map((v) => v.y)
    const box = { g, p, minX: Math.min(...xs), minY: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }
    return box
  })

  // 큰 덩어리부터 선반(shelf) 방식으로 나란히 놓는다
  boxes.sort((a, b) => b.g.length - a.g.length)
  const gap = 90 * spacing
  const rowWidth = Math.max(boxes[0]?.w ?? 0, Math.sqrt(boxes.reduce((s, b) => s + (b.w + gap) * (b.h + gap), 0)) * 1.2)
  let x = 0
  let y = 0
  let rowH = 0
  boxes.forEach((b) => {
    if (x > 0 && x + b.w > rowWidth) {
      x = 0
      y += rowH + gap
      rowH = 0
    }
    b.g.forEach((v, i) => (pos[v] = { x: x + b.p[i].x - b.minX, y: y + b.p[i].y - b.minY }))
    x += b.w + gap
    rowH = Math.max(rowH, b.h)
  })
  return new Map(nodes.map((node, i) => [node.id, pos[i]]))
}

function layoutOne(n, edges, iterations, spacing) {
  if (n === 1) return [{ x: 0, y: 0 }]
  const size = 140 * Math.sqrt(n) * spacing
  const pos = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    const r = size * 0.35 * (0.6 + (0.4 * ((i * 7919) % 97)) / 97)
    return { x: Math.cos(a) * r, y: Math.sin(a) * r }
  })
  const k = Math.sqrt((size * size) / n) * 0.75 // 이상적인 간격
  let temp = size / 8
  for (let it = 0; it < iterations; it++) {
    const disp = pos.map(() => ({ x: 0, y: 0 }))
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = pos[i].x - pos[j].x
        let dy = pos[i].y - pos[j].y
        let d2 = dx * dx + dy * dy
        if (d2 < 0.01) {
          dx = 0.1 * ((i % 3) - 1 || 1)
          dy = 0.1
          d2 = 0.02
        }
        const f = (k * k) / d2
        disp[i].x += dx * f
        disp[i].y += dy * f
        disp[j].x -= dx * f
        disp[j].y -= dy * f
      }
    }
    for (const [a, b] of edges) {
      const dx = pos[a].x - pos[b].x
      const dy = pos[a].y - pos[b].y
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01
      const f = d / k
      disp[a].x -= dx * f
      disp[a].y -= dy * f
      disp[b].x += dx * f
      disp[b].y += dy * f
    }
    for (let i = 0; i < n; i++) {
      disp[i].x -= pos[i].x * 0.03 // 가운데로
      disp[i].y -= pos[i].y * 0.03
      const len = Math.sqrt(disp[i].x ** 2 + disp[i].y ** 2) || 1
      const step = Math.min(len, temp)
      pos[i].x += (disp[i].x / len) * step
      pos[i].y += (disp[i].y / len) * step
    }
    temp = Math.max(temp * 0.985, 1)
  }
  return pos
}
