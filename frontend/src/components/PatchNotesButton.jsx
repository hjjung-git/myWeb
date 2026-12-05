import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CURRENT, RELEASES } from '../data/patchNotes.js'

// 상단 설정 옆의 버전 표시 — 마우스를 올리면(터치는 누르면) 최근 변경 3개, '전체 보기'는 패치 노트 페이지로.
function PatchNotesButton() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const closeTimer = useRef(null)
  const pointer = useRef('mouse')
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname]) // 페이지를 옮기면 닫는다

  // 바깥을 누르거나 Esc로 닫는다(터치 화면용)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // 마우스가 버튼과 창 사이를 지나가는 동안 닫히지 않게 조금 늦게 닫는다
  const show = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hide = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 180)
  }

  return (
    <div className="pn" ref={rootRef} onPointerEnter={(e) => e.pointerType === 'mouse' && show()} onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}>
      <button
        type="button"
        className={`pn-btn${open ? ' is-open' : ''}`}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        // 마우스는 올리기만 해도 열려 있으므로 누르면 그대로 두고, 터치는 누를 때마다 열고 닫는다
        onClick={() => setOpen((v) => (pointer.current === 'mouse' ? true : !v))}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`버전 ${CURRENT.version} · 패치 노트`}
      >
        v{CURRENT.version}
      </button>
      {open && (
        <div className="pn-pop" role="dialog" aria-label="최근 패치 노트">
          <p className="pn-pop-head">
            <b>패치 노트</b>
            <span>현재 v{CURRENT.version}</span>
          </p>
          <ol className="pn-pop-list">
            {RELEASES.slice(0, 3).map((r) => (
              <li key={r.version}>
                <div className="pn-pop-meta">
                  <span className="pn-ver">v{r.version}</span>
                  <time dateTime={r.date}>{r.date.replaceAll('-', '.')}</time>
                </div>
                <strong>{r.title}</strong>
                <ul>
                  {r.items.slice(0, 2).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <Link to="/patch-notes" className="pn-pop-all">
            전체 보기 →
          </Link>
        </div>
      )}
    </div>
  )
}

export default PatchNotesButton
