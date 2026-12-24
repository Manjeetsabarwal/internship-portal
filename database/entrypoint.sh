#!/bin/sh
set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"

# Keep the official image's initialization and persistent volume behavior.
# The wrapper only rotates the database role password after PostgreSQL is up;
# it never drops or recreates the database and never changes application rows.
/usr/local/bin/docker-entrypoint.sh "$@" &
postgres_pid=$!

cleanup() {
  kill "$postgres_pid" 2>/dev/null || true
  wait "$postgres_pid" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

ready=0
for attempt in $(seq 1 60); do
  if gosu postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 1
done

if [ "$ready" -ne 1 ]; then
  echo "PostgreSQL did not become ready for password synchronization" >&2
  exit 1
fi

role_identifier=$(printf '%s' "$POSTGRES_USER" | sed 's/"/""/g')
password_literal=$(printf '%s' "$POSTGRES_PASSWORD" | sed "s/'/''/g")
gosu postgres psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
  -c "ALTER ROLE \"$role_identifier\" PASSWORD '$password_literal';"

trap - INT TERM EXIT
wait "$postgres_pid"
