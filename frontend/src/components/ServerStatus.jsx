// 화면 왼쪽 아래의 작은 연결 상태 표시.
// 평소에는 보이지 않고, 집 서버와 연결이 끊기면 "사본을 보고 있다"는 것과 재연결 상황을 작게 알려 준다.
// 누르면 어디서 끊겼는지(내 인터넷 · Cloudflare · 집 서버)와 자세한 안내가 펼쳐진다.
import { useEffect, useState } from 'react'
import { useServerStatus, checkNow } from '../lib/serverStatus.js'

const fmtTime = (t) => { const d = new Date(t); const p = (n) => String(n).padStart(2, '0'); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${p(d.getHours())}:${p(d.getMinutes())}` }
const fmtAgo = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))}초` : `${Math.round(ms / 60000)}분`)

const HOPS = [
  ['net', '내 인터넷'],
  ['edge', 'Cloudflare'],
  ['api', '집 서버'],
]

export default function ServerStatus() {
  const s = useServerStatus()
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [showBack, setShowBack] = useState(false)

  // 끊긴 동안만 1초마다 다시 그려 카운트다운을 움직인다
  useEffect(() => {
    if (s.status !== 'offline') return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [s.status])

  // 다시 연결되면 4초 동안 "연결됨"을 보여 주고 사라진다
  useEffect(() => {
    if (!s.recoveredAt) return
    setShowBack(true); setOpen(false)
    const id = setTimeout(() => setShowBack(false), 4000)
    return () => clearTimeout(id)
  }, [s.recoveredAt])

  if (s.status === 'online') {
    if (!showBack) return null
    return (
      <div className="srv srv--ok" role="status">
        <span className="srv-dot" />다시 연결됨 · 최신 내용으로 바뀌었습니다
      </div>
    )
  }

  const left = s.nextRetryAt ? Math.max(0, Math.ceil((s.nextRetryAt - now) / 1000)) : null
  const retryText = left === null ? '다시 확인 중…' : `${left}초 후 재연결`
  const broken = HOPS.find(([k]) => !s.hops[k])?.[0] ?? 'api'

  return (
    <div className={'srv srv--down' + (open ? ' is-open' : '')} role="status" aria-live="polite">
      {open && (
        <div className="srv-panel">
          <div className="srv-panel-head">
            <b>서버 연결이 잠시 끊겼어요</b>
            <button type="button" className="srv-x" onClick={() => setOpen(false)} aria-label="닫기">×</button>
          </div>
          <ol className="srv-hops">
            {HOPS.map(([k, label], i) => (
              <li key={k} className={s.hops[k] ? 'ok' : k === broken ? 'bad' : 'unknown'}>
                {i > 0 && <span className="srv-link" />}
                <span className="srv-node">{s.hops[k] ? '✓' : k === broken ? '✕' : '?'}</span>
                <small>{label}</small>
              </li>
            ))}
          </ol>
          <p>
            {broken === 'net'
              ? '이 기기의 인터넷 연결이 끊긴 것 같아요.'
              : broken === 'edge'
                ? 'Cloudflare까지 닿지 않아요. 잠시 뒤 다시 시도해 주세요.'
                : '이 사이트는 집에서 직접 운영하는 서버로 동작해요. 서버와의 연결이 잠깐 불안정한 상태이며, 일시적인 현상이라 자동으로 다시 연결합니다.'}
          </p>
          <dl className="srv-meta">
            {s.snapshotAt && (<><dt>보고 있는 내용</dt><dd>{fmtTime(s.snapshotAt)}에 저장된 사본</dd></>)}
            <dt>끊긴 지</dt><dd>{fmtAgo(now - s.downSince)}</dd>
            <dt>재연결 시도</dt><dd>{s.tries}회 · {retryText}</dd>
          </dl>
          <button type="button" className="srv-retry" onClick={checkNow}>지금 다시 연결</button>
        </div>
      )}
      <button type="button" className="srv-pill" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="srv-dot" />
        <span className="srv-pill-text">
          {s.snapshotAt ? <>사본 보는 중 <i>· {fmtTime(s.snapshotAt)}</i></> : '서버 연결 끊김'}
        </span>
        <span className="srv-pill-retry">{retryText}</span>
      </button>
    </div>
  )
}
