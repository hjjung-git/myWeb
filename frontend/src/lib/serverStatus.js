// 백엔드(집 서버) 연결 상태 — apiGet이 성공/실패를 알려 주면 여기서 상태를 모아 둔다.
// 끊기면 주기적으로 다시 확인하고, 화면 구석의 작은 표시(ServerStatus)가 이 상태를 보여 준다.
import { useSyncExternalStore } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const RETRY_SECONDS = [5, 10, 20, 30] // 재시도 간격: 점점 늘리다 30초에서 멈춘다

let state = {
  status: 'online',          // online | offline
  hops: { net: true, edge: true, api: true }, // 내 인터넷 · Cloudflare · 집 서버
  downSince: null,           // 끊긴 시각
  snapshotAt: null,          // 지금 보이는 사본이 저장된 시각(사본을 쓰는 중일 때만)
  tries: 0,                  // 재시도 횟수
  nextRetryAt: null,         // 다음 재시도 시각
  recoveredAt: null,         // 다시 연결된 시각(잠깐 '연결됨'을 보여 줄 때 쓴다)
}
const listeners = new Set()
let timer = null

function set(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

export function useServerStatus() {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => state)
}

// apiGet이 응답을 받았을 때
export function reportOk() {
  if (state.status === 'online') return
  clearTimeout(timer)
  set({ status: 'online', hops: { net: true, edge: true, api: true }, downSince: null, snapshotAt: null,
        tries: 0, nextRetryAt: null, recoveredAt: Date.now() })
  window.dispatchEvent(new Event('server-online')) // 화면이 최신 데이터를 다시 불러오게 한다
}

// apiGet이 서버에 닿지 못했을 때
export function reportFail() {
  if (state.status === 'offline') return
  set({ status: 'offline', downSince: Date.now(), recoveredAt: null, tries: 0 })
  diagnose()
  schedule()
}

// 사본(캐시)을 대신 보여 줄 때 — 가장 오래된 사본 시각을 표시한다
export function noteSnapshot(savedAt) {
  if (!state.snapshotAt || savedAt < state.snapshotAt) set({ snapshotAt: savedAt })
}

function schedule() {
  const wait = RETRY_SECONDS[Math.min(state.tries, RETRY_SECONDS.length - 1)]
  set({ nextRetryAt: Date.now() + wait * 1000 })
  clearTimeout(timer)
  timer = setTimeout(checkNow, wait * 1000)
}

// 어디서 끊겼는지 확인: 내 인터넷 → Cloudflare(이 사이트 파일) → 집 서버(API)
async function diagnose() {
  const net = navigator.onLine
  const edge = net && (await ping(`/favicon.svg?ping=${Date.now()}`))
  const api = edge && (await ping(`${API_BASE_URL}/api/auth/status`))
  set({ hops: { net, edge, api } })
  return api
}

async function ping(url) {
  try {
    const res = await fetch(url, { cache: 'no-store', credentials: 'include', signal: AbortSignal.timeout(5000) })
    return res.ok
  } catch {
    return false
  }
}

export async function checkNow() {
  clearTimeout(timer)
  set({ tries: state.tries + 1, nextRetryAt: null })
  if (await diagnose()) reportOk()
  else schedule()
}

// 서버에 닿지 못한 실패인지: 네트워크 오류(fetch 예외) 또는 Cloudflare가 집 서버에 못 닿을 때의 5xx
export function isUnreachable(errOrRes) {
  if (errOrRes instanceof Response) return [502, 503, 504, 520, 521, 522, 523, 524, 530].includes(errOrRes.status)
  return errOrRes instanceof TypeError || errOrRes?.name === 'TimeoutError'
}

// 다시 연결될 때마다 1씩 커지는 값 — App이 이 값을 key로 써서 화면을 다시 그리게 한다(최신 데이터 다시 불러오기)
let epoch = 0
const epochListeners = new Set()
window.addEventListener('server-online', () => { epoch += 1; epochListeners.forEach((fn) => fn()) })
export function useDataEpoch() {
  return useSyncExternalStore((fn) => { epochListeners.add(fn); return () => epochListeners.delete(fn) }, () => epoch)
}
