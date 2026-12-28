#!/usr/bin/env bash
# SPDX-FileCopyrightText: tpp57
# SPDX-License-Identifier: AGPL-3.0-only
#
# 2インスタンス連合テスト環境（packages/backend/test-federation）を
# rootless podman で扱うためのヘルパー。
#
# - ツールは scripts/fork/dev-env の flake から供給する
# - コンテナ状態・ログ・PID はすべて .fork-test/fed/ 配下
# - 正準 URL は upstream と同じ https://a.test / https://b.test
# - コンテナの nginx は 127.0.0.2:18443 / 127.0.0.3:18443 で待ち受け、
#   host の root nginx (127.0.0.1:443, SNI で振り分け) を経由してアクセスする
# - 前提: /etc/hosts の a.test / b.test と、host 側の SNI プロキシ設定
#   （FORK.md の「連合の再現」を参照）
#
# 使い方:
#   scripts/fork/fed-env.sh init       証明書・設定・compose override を生成する
#   scripts/fork/fed-env.sh up         ビルド済みバックエンドでインスタンスを起動する
#   scripts/fork/fed-env.sh status     起動状態を表示する
#   scripts/fork/fed-env.sh logs [svc] ログを表示する
#   scripts/fork/fed-env.sh down       停止する（DB・Redis のデータは残る）
#   scripts/fork/fed-env.sh destroy    停止して .fork-test/fed と生成物を削除する
#   scripts/fork/fed-env.sh test [args...]  tester コンテナで連合テストを実行する
#   scripts/fork/fed-env.sh flag on|off    .config/docker.env のフォークフラグを切り替える
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DEV_ENV="$ROOT/scripts/fork/dev-env"
FED_DIR="$ROOT/packages/backend/test-federation"

if [ "${NARIKIRI_DEV_ENV:-}" != "1" ]; then
	exec nix develop "$DEV_ENV" --command env NARIKIRI_DEV_ENV=1 bash "$0" "$@"
fi

STATE_DIR="${FORK_FED_STATE_DIR:-$ROOT/.fork-test/fed}"
PODMAN_SOCK="${FORK_FED_PODMAN_SOCK:-/tmp/podman.sock}"
export DOCKER_HOST="unix://$PODMAN_SOCK"
export NODE_VERSION="$(tr -d '[:space:]' < "$ROOT/.node-version")"
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-test-federation}"

HOSTS=(a.test b.test)

COMPOSE=(
	docker-compose
	--project-directory "$FED_DIR"
	-f "$FED_DIR/compose.yml"
	-f "$FED_DIR/compose.override.yaml"
	-f "$STATE_DIR/compose.local.yml"
)

log() { printf '==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

ensure_git_exclude() {
	local exclude="$ROOT/.git/info/exclude"
	[ -d "$ROOT/.git" ] || return 0
	mkdir -p "$ROOT/.git/info"
	if ! grep -qxF '.fork-test/' "$exclude" 2>/dev/null; then
		printf '\n# fork test env\n.fork-test/\n' >> "$exclude"
	fi
}

ensure_podman_user_config() {
	mkdir -p "$HOME/.config/containers"
	if [ ! -f "$HOME/.config/containers/policy.json" ]; then
		cat > "$HOME/.config/containers/policy.json" <<'EOF'
{
  "default": [
    { "type": "insecureAcceptAnything" }
  ]
}
EOF
		log "$HOME/.config/containers/policy.json を作成しました"
	fi
	if [ ! -f "$HOME/.config/containers/registries.conf" ]; then
		cat > "$HOME/.config/containers/registries.conf" <<'EOF'
unqualified-search-registries = ["docker.io"]
EOF
		log "$HOME/.config/containers/registries.conf を作成しました"
	fi
}

ensure_configs() {
	mkdir -p "$FED_DIR/.config" "$FED_DIR/certificates" "$STATE_DIR"
	if [ ! -f "$FED_DIR/.config/docker.env" ]; then
		cp "$FED_DIR/.config/example.docker.env" "$FED_DIR/.config/docker.env"
	fi
	for i in "${!HOSTS[@]}"; do
		local host="${HOSTS[$i]}"
		# nginx 設定は upstream のテンプレートそのまま（ホスト名だけ置換）
		sed "s/\${HOST}/$host/g" "$FED_DIR/.config/example.conf" > "$FED_DIR/.config/$host.conf"
		if [ ! -f "$FED_DIR/.config/$host.default.yml" ]; then
			sed "s/\${HOST}/$host/g" "$FED_DIR/.config/example.default.yml" > "$FED_DIR/.config/$host.default.yml"
		fi
	done
}

ensure_certs() {
	local certdir="$FED_DIR/certificates"
	mkdir -p "$certdir"
	if [ ! -f "$certdir/rootCA.crt" ] || [ ! -f "$certdir/rootCA.key" ]; then
		log "テスト用 rootCA を生成"
		openssl genrsa -des3 -passout pass:rootCA -out "$certdir/rootCA.key" 4096 >/dev/null 2>&1
		openssl req -x509 -new -nodes -batch \
			-key "$certdir/rootCA.key" -sha256 -days 1024 -passin pass:rootCA \
			-subj "/CN=Misskey Narikiri Test Root CA" \
			-out "$certdir/rootCA.crt"
	fi
	for i in "${!HOSTS[@]}"; do
		local host="${HOSTS[$i]}"
		cat > "$STATE_DIR/$host.ext" <<EOF
subjectAltName=DNS:$host
basicConstraints=CA:FALSE
keyUsage=digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
EOF
		openssl req -new -newkey rsa:2048 -sha256 -nodes \
			-keyout "$certdir/$host.key" \
			-subj "/CN=$host/emailAddress=admin@$host/C=JP/O=Misskey Tester/OU=Local Dev" \
			-out "$certdir/$host.csr" >/dev/null 2>&1
		openssl x509 -req -sha256 \
			-in "$certdir/$host.csr" \
			-CA "$certdir/rootCA.crt" -CAkey "$certdir/rootCA.key" -CAcreateserial \
			-passin pass:rootCA -days 500 \
			-extfile "$STATE_DIR/$host.ext" \
			-out "$certdir/$host.crt" >/dev/null 2>&1
		rm -f "$certdir/$host.csr"
	done
	chmod 644 "$certdir"/*.test.key
}

write_compose_override() {
	mkdir -p "$FED_DIR/volumes/files.a" "$FED_DIR/volumes/files.b"
	cat > "$STATE_DIR/compose.local.yml" <<EOF
services:
  a.test:
    ports:
      - "127.0.0.2:18443:443"
  b.test:
    ports:
      - "127.0.0.3:18443:443"
  misskey.a.test:
    environment:
      pnpm_config_verify_deps_before_run: "false"
    volumes:
      - "$FED_DIR/volumes/files.a:/misskey/files"
  misskey.b.test:
    environment:
      pnpm_config_verify_deps_before_run: "false"
    volumes:
      - "$FED_DIR/volumes/files.b:/misskey/files"
  daemon:
    environment:
      pnpm_config_verify_deps_before_run: "false"
  tester:
    environment:
      pnpm_config_verify_deps_before_run: "false"
EOF
}

podman_running() {
	[ -S "$PODMAN_SOCK" ] || return 1
	podman --url "unix://$PODMAN_SOCK" info >/dev/null 2>&1
}

start_podman() {
	ensure_podman_user_config
	if podman_running; then
		log "podman service は起動済み ($PODMAN_SOCK)"
		return 0
	fi
	rm -f "$PODMAN_SOCK"
	log "podman service を起動 ($PODMAN_SOCK)"
	nohup podman system service --time=0 "unix://$PODMAN_SOCK" > "$STATE_DIR/podman.log" 2>&1 &
	echo $! > "$STATE_DIR/podman.pid"
	local i
	for i in $(seq 1 50); do
		if podman_running; then return 0; fi
		sleep 0.2
	done
	die "podman service が起動しませんでした（$STATE_DIR/podman.log を確認）"
}

stop_podman() {
	if [ -f "$STATE_DIR/podman.pid" ]; then
		local pid
		pid="$(cat "$STATE_DIR/podman.pid")"
		kill "$pid" 2>/dev/null || true
		for _ in $(seq 1 25); do
			kill -0 "$pid" 2>/dev/null || break
			sleep 0.1
		done
		rm -f "$STATE_DIR/podman.pid"
	fi
	rm -f "$PODMAN_SOCK"
}

do_init() {
	ensure_git_exclude
	ensure_podman_user_config
	ensure_configs
	ensure_certs
	write_compose_override
	log "初期化完了: certificates / .config / $STATE_DIR/compose.local.yml"
}

wait_instance() {
	local host="$1"
	local ca="$FED_DIR/certificates/rootCA.crt"
	local i
	for i in $(seq 1 120); do
		if curl -fsS --max-time 2 --cacert "$ca" --resolve "$host:443:127.0.0.1" \
			-H 'Content-Type: application/json' -d '{}' "https://$host/api/meta" >/dev/null 2>&1; then
			return 0
		fi
		sleep 0.5
	done
	die "https://$host の応答がありません（host 側の 443 SNI プロキシと /etc/hosts を確認してください）"
}

do_up() {
	do_init
	start_podman
	log "連合インスタンスを起動 (NODE_VERSION=$NODE_VERSION, flags=$(grep -E '^MISSKEY_FORK_' "$FED_DIR/.config/docker.env" | tr '\n' ' '))"
	(
		cd "$FED_DIR"
		"${COMPOSE[@]}" up -d --wait --wait-timeout 900 --scale tester=0
		# nginx は起動時に上流 (misskey.*) の IP を解決する。misskey が作り直された場合に
		# 古い IP を掴んだままにならないよう、毎回 nginx を再起動して解決し直す。
		"${COMPOSE[@]}" restart a.test b.test >/dev/null
		# proxy_cache は Cache-Control 付きのエラー応答も保持することがあるため起動時に掃除する
		"${COMPOSE[@]}" exec -T a.test sh -c 'rm -rf /tmp/nginx_cache/*' >/dev/null 2>&1 || true
		"${COMPOSE[@]}" exec -T b.test sh -c 'rm -rf /tmp/nginx_cache/*' >/dev/null 2>&1 || true
	)
	wait_instance a.test
	wait_instance b.test
	if ! getent hosts a.test >/dev/null 2>&1; then
		log "警告: host で a.test が解決できません。/etc/hosts (NixOS の networking.extraHosts) を確認してください"
	fi
	log "起動完了:"
	log "  A: https://a.test"
	log "  B: https://b.test"
	log "  rootCA: $FED_DIR/certificates/rootCA.crt"
}

do_down() {
	(
		cd "$FED_DIR"
		"${COMPOSE[@]}" down
	) || true
	stop_podman
	log "停止しました（データは $FED_DIR/volumes に残っています）"
}

do_destroy() {
	do_down
	[ -z "${FORK_FED_STATE_DIR:-}" ] || die "FORK_FED_STATE_DIR 指定時は destroy を使えません"
	rm -rf "$FED_DIR/certificates" "$FED_DIR/volumes" "$STATE_DIR"
	for host in "${HOSTS[@]}"; do
		rm -f "$FED_DIR/.config/$host.conf" "$FED_DIR/.config/$host.default.yml"
	done
	rm -f "$FED_DIR/.config/docker.env"
	log "連合テストの生成物を削除しました"
}

do_status() {
	printf 'state dir: %s\n' "$STATE_DIR"
	if podman_running; then printf 'podman: running (%s)\n' "$PODMAN_SOCK"; else printf 'podman: stopped\n'; fi
	if getent hosts a.test >/dev/null 2>&1 && getent hosts b.test >/dev/null 2>&1; then
		printf 'hosts: a.test / b.test resolved\n'
	else
		printf 'hosts: a.test / b.test NOT resolved\n'
	fi
	if curl -fsS --max-time 2 --cacert "$FED_DIR/certificates/rootCA.crt" --resolve a.test:443:127.0.0.1 \
		-H 'Content-Type: application/json' -d '{}' https://a.test/api/meta >/dev/null 2>&1; then
		printf 'host proxy: https://a.test reachable\n'
	else
		printf 'host proxy: https://a.test NOT reachable\n'
	fi
	(
		cd "$FED_DIR"
		"${COMPOSE[@]}" ps
	) || true
}

do_flag() {
	local value="${1:-}"
	case "$value" in
		on) sed -i '/^MISSKEY_FORK_AVATAR_DECORATION_FEDERATION=/d' "$FED_DIR/.config/docker.env"; echo 'MISSKEY_FORK_AVATAR_DECORATION_FEDERATION=true' >> "$FED_DIR/.config/docker.env" ;;
		off) sed -i '/^MISSKEY_FORK_AVATAR_DECORATION_FEDERATION=/d' "$FED_DIR/.config/docker.env" ;;
		*) die "flag には on または off を指定してください" ;;
	esac
	log "docker.env のフォークフラグを $value にしました（反映には up / コンテナ再作成が必要）"
}

usage() {
	cat <<'EOF'
使い方:
  scripts/fork/fed-env.sh init       証明書・設定・compose override を生成する
  scripts/fork/fed-env.sh up         ビルド済みバックエンドでインスタンスを起動する
  scripts/fork/fed-env.sh status     起動状態を表示する
  scripts/fork/fed-env.sh logs [svc] ログを表示する
  scripts/fork/fed-env.sh down       停止する（DB・Redis のデータは残る）
  scripts/fork/fed-env.sh destroy    停止して .fork-test/fed と生成物を削除する
  scripts/fork/fed-env.sh test [args...]  tester コンテナで連合テストを実行する
  scripts/fork/fed-env.sh flag on|off    .config/docker.env のフォークフラグを切り替える
EOF
}

cmd="${1:-}"
shift || true
case "$cmd" in
	init) do_init ;;
	up) do_up ;;
	down) do_down ;;
	destroy) do_destroy ;;
	status) do_status ;;
	flag) do_flag "$@" ;;
	logs)
		cd "$FED_DIR"
		"${COMPOSE[@]}" logs -f --tail=100 "$@"
		;;
	test)
		do_up
		cd "$FED_DIR"
		"${COMPOSE[@]}" run --rm --no-deps tester "$@"
		;;
	*) usage; [ -n "$cmd" ] && exit 2 || exit 0 ;;
esac
