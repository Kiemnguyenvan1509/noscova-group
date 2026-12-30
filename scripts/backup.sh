#!/bin/bash
# Daily backup of the live site (aaPanel → Cron runs this file): database schema "noscova", uploaded media and .env,
# in one file under /www/backup/noscova. Keeps the last 7 days plus the Sunday files of the last 5 weeks.
# Restore: see "Khôi phục" in README.md.
set -uo pipefail
umask 077
export PATH=/usr/local/bin:/usr/bin:/bin:$PATH

APP=/www/wwwroot/noscova
DEST=/www/backup/noscova
DB_CONTAINER=sbshared-db

exec 8>/tmp/noscova-backup.lock
flock -w 600 8 || { echo "LỖI: lần sao lưu trước chưa xong"; exit 1; }

mkdir -p "$DEST"
work=$(mktemp -d "$DEST/.work.XXXXXX") || exit 1
trap 'rm -rf "$work"' EXIT
fail() { echo "$(date '+%F %T') LỖI sao lưu: $1 (các bản cũ vẫn giữ nguyên)"; exit 1; }

free_mb=$(df -Pm "$DEST" | awk 'NR==2{print $4}')
[ "$free_mb" -gt 1024 ] || fail "ổ đĩa chỉ còn ${free_mb}MB"

# Only the schema of this site: the database server is shared with other projects.
docker exec "$DB_CONTAINER" pg_dump -U postgres -d postgres -n noscova -Fc --no-owner --no-privileges > "$work/db.dump" || fail "không xuất được dữ liệu"
tables=$(docker exec -i "$DB_CONTAINER" pg_restore -l < "$work/db.dump" | grep -c 'TABLE DATA')
[ "$tables" -gt 0 ] || fail "file dữ liệu rỗng"

cp "$APP/.env" "$work/env"
name="noscova_$(date +%F_%H%M)_$(LC_ALL=C date +%a).tar.gz"
tar -czf "$work/out.tar.gz" -C "$work" db.dump env -C "$APP" media || fail "không nén được file"
tar -tzf "$work/out.tar.gz" > /dev/null || fail "file nén bị hỏng"
mv "$work/out.tar.gz" "$DEST/$name"

# Tidy up only after a good backup, and only files made by this script.
find "$DEST" -maxdepth 1 -type f -name 'noscova_*.tar.gz' ! -name '*_Sun.tar.gz' -mtime +6 -delete
find "$DEST" -maxdepth 1 -type f -name 'noscova_*_Sun.tar.gz' -mtime +34 -delete

echo "$(date '+%F %T') Đã sao lưu: $DEST/$name ($(du -h "$DEST/$name" | cut -f1), $tables bảng). Đang giữ $(ls "$DEST"/noscova_*.tar.gz | wc -l) bản."
