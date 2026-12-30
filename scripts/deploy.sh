#!/bin/bash
# Puts the newest commit of origin/main on the live site. Called by the aaPanel webhook after a push to GitHub;
# can also be run by hand: bash /www/wwwroot/noscova/scripts/deploy.sh   (FORCE=1 rebuilds without a new commit, e.g. after editing .env)
# The new version is tested on a spare port first; if anything fails, the site keeps running the old one.
set -uo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin:$PATH HOME=/root

APP=/www/wwwroot/noscova
LOG=$APP/.git/deploy.log
TEST_PORT=${TEST_PORT:-3029}

say() { echo "$(date '+%F %T') $*"; }
fail() { say "LỖI: $* — website vẫn chạy bản cũ"; exit 1; }
healthy() { # port
  local u
  for u in / /en /vi /vi/news /admin/dang-nhap; do
    [ "$(curl -s -m 15 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$1$u")" = 200 ] || { say "trang $u không mở được (cổng $1)"; return 1; }
  done
}
wait_healthy() { local i; for i in 1 2 3 4 5 6; do sleep 5; healthy "$1" && return 0; done; return 1; }

# Everything is in a function so that git can replace this file while it runs.
main() {
  cd "$APP" || fail "không thấy $APP"
  exec 9>/tmp/noscova-deploy.lock
  flock -w 1200 9 || fail "lần cập nhật trước chạy quá 20 phút"

  git fetch -q origin main || fail "không lấy được code từ GitHub"
  local new deployed sql
  new=$(git rev-parse origin/main)
  deployed=$(cat .git/deployed 2>/dev/null || git rev-parse HEAD)
  if [ "$new" = "$deployed" ] && [ -z "${FORCE:-}" ]; then say "Không có code mới (${new:0:7})"; exit 0; fi

  say "===== Cập nhật ${deployed:0:7} → ${new:0:7}: $(git log -1 --format=%s "$new")"
  [ "$(df -Pm "$APP" | awk 'NR==2{print $4}')" -gt 3072 ] || fail "ổ đĩa còn dưới 3GB, cần dọn trước"
  git merge -q --ff-only origin/main || fail "code trên máy chủ đã bị sửa tay, không ghép được"

  # New files in scripts/sql change the database and must run before the build. A backup is taken first.
  touch .git/sql-applied
  for sql in $(git diff --name-only --diff-filter=A "$deployed" "$new" -- 'scripts/sql/*.sql' | sort); do
    grep -qxF "$sql" .git/sql-applied && continue
    bash scripts/backup.sh || fail "không sao lưu được trước khi đổi cơ sở dữ liệu"
    docker run --rm --network host --env-file .env -v "$APP/scripts:/scripts:ro" noscova-web:latest node /scripts/run-sql.cjs "/$sql" || fail "chạy $sql"
    echo "$sql" >> .git/sql-applied
  done

  # "latest" is always the version that is running; keep it under its own name while the new one is built and tested.
  docker tag noscova-web:latest noscova-web:running || fail "không thấy bản đang chạy"
  docker compose build > /tmp/noscova-build.log 2>&1 || { grep -iE 'error|cause' /tmp/noscova-build.log | head -8; fail "dựng bản mới (chi tiết: /tmp/noscova-build.log)"; }

  docker rm -f noscova-test > /dev/null 2>&1
  docker run -d --rm --name noscova-test --network host --env-file .env -e NODE_ENV=production -e PORT=$TEST_PORT -e HOSTNAME=127.0.0.1 \
    -v "$APP/media:/app/media:ro" noscova-web:latest > /dev/null || { docker tag noscova-web:running noscova-web:latest; fail "không chạy thử được bản mới"; }
  if ! wait_healthy $TEST_PORT; then
    docker logs --tail 15 noscova-test; docker rm -f noscova-test > /dev/null; docker tag noscova-web:running noscova-web:latest
    fail "bản mới không qua được bước chạy thử"
  fi
  docker rm -f noscova-test > /dev/null

  docker compose up -d > /dev/null 2>&1
  if ! wait_healthy 3020; then
    docker tag noscova-web:running noscova-web:latest; docker compose up -d > /dev/null 2>&1
    fail "bản mới lỗi khi chạy thật, đã quay lại bản trước"
  fi
  docker tag noscova-web:running noscova-web:previous # to go back by hand: tag it as latest, then docker compose up -d
  docker rmi noscova-web:running > /dev/null 2>&1
  echo "$new" > .git/deployed
  # Free the disk: older images of this site and the build step's cache (installed packages stay cached). Other projects are not touched.
  docker image prune -f --filter label=com.docker.compose.project=noscova > /dev/null 2>&1
  docker buildx prune -f --filter 'description~=noscova-build' > /dev/null 2>&1
  say "XONG: website đang chạy ${new:0:7}"
}

main "$@" 2>&1 | tee -a "$LOG"
exit "${PIPESTATUS[0]}"
