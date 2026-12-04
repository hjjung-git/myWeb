#!/usr/bin/env bash
# 백엔드 재배포를 한 번에: 맥에서 빌드 → 서버로 전송 → 백업·교체·재시작 → 확인
#
#   ./scripts/deploy-backend.sh            배포
#   ./scripts/deploy-backend.sh --test     테스트까지 돌린 뒤 배포
#   ./scripts/deploy-backend.sh --rollback 바로 전 jar로 되돌리기
#
# 서버 주소는 ~/.ssh/config 의 'myweb' 별칭을 쓴다(처음 한 번 설정, README 참고).
# 다른 이름을 쓰려면: MYWEB_HOST=별칭 ./scripts/deploy-backend.sh
# 서버에서 sudo 비밀번호를 한 번 묻는다(입력은 사용자가 직접).
set -euo pipefail

HOST="${MYWEB_HOST:-myweb}"
API="https://api.hnjnjng.win"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

step() { printf '\n\033[1;32m▶ %s\033[0m\n' "$1"; }

wait_api() {
  step "API 응답 확인 (최대 90초)"
  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "$API/api/certifications"; then
      echo "API 정상"
      curl -fsS "$API/api/chat/status" && echo
      return 0
    fi
    sleep 3
  done
  echo "API가 90초 안에 응답하지 않았습니다. 되돌리려면: $0 --rollback" >&2
  return 1
}

if [[ "${1:-}" == "--rollback" ]]; then
  step "서버: 바로 전 jar로 되돌리고 재시작"
  ssh -t "$HOST" 'set -e
    cp /opt/myweb/app.jar.prev /opt/myweb/app.jar
    sudo systemctl restart myweb'
  wait_api
  exit 0
fi

step "1/4 빌드 (맥)"
cd "$ROOT/my-server"
if [[ "${1:-}" == "--test" ]]; then
  ./mvnw -q clean package
else
  ./mvnw -q clean package -DskipTests
fi
JAR="$(ls target/*.jar | grep -v -- '-plain' | head -1)"
echo "$JAR"

step "2/4 서버로 전송"
# scp 대신 ssh로 바로 보낸다(서버에 sftp가 없으면 scp가 "Connection closed"로 끊긴다)
ssh "$HOST" 'cat > ~/app.jar.new' < "$JAR"
ssh "$HOST" 'ls -l ~/app.jar.new'

step "3/4 서버: 백업 → 교체 → 재시작"
ssh -t "$HOST" 'set -e
  ~/myweb-backup.sh
  cp /opt/myweb/app.jar /opt/myweb/app.jar.prev
  sudo install -o jaeroj9 -g jaeroj9 -m 644 ~/app.jar.new /opt/myweb/app.jar
  sudo systemctl restart myweb
  sleep 5
  systemctl is-active myweb
  journalctl -u myweb -n 40 --no-pager | grep -E "ERROR|Exception" || echo "최근 로그에 ERROR 없음"'

step "4/4 확인"
wait_api
step "배포 끝"
