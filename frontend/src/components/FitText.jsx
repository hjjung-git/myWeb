import { useLayoutEffect, useRef } from 'react'

// 한 줄에 들어가게 글자 크기를 줄여 주는 텍스트 — 제목·요약처럼 짧은 글이 두세 줄로 나뉘지 않게 한다.
// max(px)에서 시작해 칸을 넘치면 1px씩 줄이고, min(px)까지 줄여도 넘치면
//  · overflow="ellipsis": 한 줄을 유지하고 끝을 …로 줄인다(전체 글은 title로 보여 줌)
//  · overflow="wrap": 줄바꿈을 허용한다(잘리는 것보다 낫다)
// 칸 크기가 바뀌면(창 크기 등) 다시 맞춘다.
function FitText({ as: Tag = 'span', max, min, overflow = 'ellipsis', className, children }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const fit = () => {
      el.style.whiteSpace = 'nowrap'
      el.style.overflow = 'hidden'
      el.style.textOverflow = 'clip'
      let size = max
      el.style.fontSize = `${size}px`
      while (size > min && el.scrollWidth > el.clientWidth + 1) {
        size -= 1
        el.style.fontSize = `${size}px`
      }
      if (el.scrollWidth > el.clientWidth + 1) {
        if (overflow === 'wrap') {
          el.style.whiteSpace = 'normal'
          el.style.overflow = 'visible'
        } else {
          el.style.textOverflow = 'ellipsis'
        }
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el.parentElement ?? el)
    if (document.fonts?.ready) document.fonts.ready.then(fit).catch(() => {})
    return () => observer.disconnect()
  }, [max, min, overflow, children])

  const text = typeof children === 'string' ? children : undefined
  return (
    <Tag ref={ref} className={className} title={text} style={{ display: 'block', maxWidth: '100%' }}>
      {children}
    </Tag>
  )
}

export default FitText
