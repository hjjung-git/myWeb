import { PHASES, RELEASES, phaseOf } from '../data/patchNotes.js'

// 패치 노트 전체 — 큰 단계(앞자리 버전)별로 묶어 최신순으로 보여 준다.
function PatchNotes() {
  const groups = []
  RELEASES.forEach((r) => {
    const phase = phaseOf(r.version)
    const last = groups[groups.length - 1]
    if (last && last.phase === phase) last.releases.push(r)
    else groups.push({ phase, releases: [r] })
  })

  return (
    <section className="pn-page">
      <p className="eyebrow">myWeb</p>
      <h1 className="section-title">패치 노트</h1>
      <p className="pn-page-lead">
        커밋과 배포 기록을 버전으로 묶었습니다. 앞자리는 큰 단계, 가운데는 기능 묶음, 끝자리는 작은 수정입니다.
      </p>
      {groups.map((g) => (
        <div key={g.phase} className="pn-phase">
          <h2>
            <span>{g.phase}</span>
            {PHASES[g.phase]}
          </h2>
          <ol className="pn-timeline">
            {g.releases.map((r) => (
              <li key={r.version} id={`v${r.version}`}>
                <div className="pn-rel-head">
                  <span className="pn-ver">v{r.version}</span>
                  <h3>{r.title}</h3>
                  <time dateTime={r.date}>{r.date.replaceAll('-', '.')}</time>
                  {r.areas?.map((a) => (
                    <span key={a} className="pn-area">
                      {a}
                    </span>
                  ))}
                </div>
                <ul>
                  {r.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}

export default PatchNotes
