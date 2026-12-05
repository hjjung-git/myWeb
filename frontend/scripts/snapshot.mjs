// 빌드 직전에 실행: 서버의 공개 데이터(글·코드·포트폴리오 등)와 이미지를 public/snapshot/에 사본으로 받아 둔다.
// 배포된 사이트가 집 서버와 연결이 끊겼을 때 이 사본을 대신 보여 준다(src/lib/api.js의 fromSnapshot).
// 서버에 닿지 않으면 아무것도 바꾸지 않고 끝난다 — 빌드는 절대 실패시키지 않는다.
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const API = process.env.SNAPSHOT_API ?? process.env.VITE_API_BASE_URL ?? 'https://api.hnjnjng.win'
const OUT = path.resolve('public/snapshot')
const IMG = path.join(OUT, 'images')

// API 경로 → 사본 파일 이름 (api.js의 snapshotFile과 같은 규칙)
const fileOf = (p) => p.replace(/^\/api\//, '').replace(/[^a-zA-Z0-9-]+/g, '_') + '.json'
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }

async function get(p) {
  const res = await fetch(API + p, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${res.status} ${p}`)
  return res.json()
}

async function main() {
  const files = {}
  const texts = []
  const save = async (p, data) => {
    const f = fileOf(p)
    const text = JSON.stringify(data)
    await writeFile(path.join(OUT, f), text)
    files[p] = f
    texts.push(text)
    return data
  }
  const tryList = async (p) => { try { return await save(p, await get(p)) } catch (e) { console.warn('[snapshot] 건너뜀', e.message); return null } }
  const details = async (list, base) => {
    for (const { id } of list ?? []) await tryList(`${base}/${id}`)
  }

  await get('/api/posts/index') // 서버 확인 — 실패하면 아래 catch로
  await mkdir(IMG, { recursive: true })

  await details(await tryList('/api/posts/index'), '/api/posts')
  await details(await tryList('/api/snippets'), '/api/snippets')
  const projects = await tryList('/api/portfolio-items?type=PROJECT')
  const experiences = await tryList('/api/portfolio-items?type=EXPERIENCE')
  await details([...(projects ?? []), ...(experiences ?? [])], '/api/portfolio-items')
  await details(await tryList('/api/certifications'), '/api/certifications')
  await details(await tryList('/api/educations'), '/api/educations')
  await tryList('/api/skill-levels')
  await tryList('/api/graph/view')

  // 받은 데이터 속 이미지(/api/images/숫자) — 한 번 올린 이미지는 바뀌지 않으므로 이미 있으면 다시 받지 않는다
  const have = Object.fromEntries((await readdir(IMG)).map((f) => [f.split('.')[0], f]))
  const ids = new Set(texts.flatMap((t) => [...t.matchAll(/\/api\/images\/(\d+)/g)].map((m) => m[1])))
  const images = {}
  let fresh = 0
  for (const id of ids) {
    if (have[id]) { images[id] = have[id]; continue }
    try {
      const res = await fetch(`${API}/api/images/${id}`, { signal: AbortSignal.timeout(15000) })
      if (!res.ok) continue
      const f = `${id}.${EXT[res.headers.get('content-type')?.split(';')[0]] ?? 'bin'}`
      await writeFile(path.join(IMG, f), Buffer.from(await res.arrayBuffer()))
      images[id] = f
      fresh++
    } catch { /* 이미지 하나 실패는 무시 */ }
  }

  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify({ savedAt: Date.now(), files, images }))
  console.log(`[snapshot] 데이터 ${Object.keys(files).length}개, 이미지 ${Object.keys(images).length}장(새로 ${fresh}장)`)
}

main().catch(async (e) => {
  const old = existsSync(path.join(OUT, 'manifest.json')) ? JSON.parse(await readFile(path.join(OUT, 'manifest.json'), 'utf8')) : null
  console.warn(`[snapshot] 서버에 닿지 않아 사본을 갱신하지 않음 (${e.message})` + (old ? ` — 기존 사본 유지(${new Date(old.savedAt).toISOString()})` : ''))
})
