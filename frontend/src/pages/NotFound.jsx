import { Link } from 'react-router-dom'

// 없는 주소로 들어왔을 때 — 빈 화면 대신 안내와 돌아갈 곳을 보여 준다.
// (Cloudflare가 모든 주소에 index.html을 주므로, 없는 주소의 판단은 여기 라우터가 한다)
function NotFound() {
  return (
    <section className="not-found">
      <p className="not-found-code" aria-hidden="true">404</p>
      <h1 className="section-title">페이지를 찾을 수 없습니다</h1>
      <p className="not-found-text">주소가 바뀌었거나 없는 페이지입니다.</p>
      <div className="not-found-links">
        <Link to="/" className="btn-primary">포트폴리오 홈</Link>
        <Link to="/archive" className="btn-secondary">Archive</Link>
      </div>
    </section>
  )
}

export default NotFound
