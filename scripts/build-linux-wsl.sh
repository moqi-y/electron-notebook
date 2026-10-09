#!/usr/bin/env bash
#
# 在 WSL2 中构建 Linux 安装包（AppImage + deb）
#
# 为什么必须走 WSL？
#   Linux 包不能在 Windows 上直接构建，有两层硬伤：
#   1) AppImage 需要创建符号链接，Windows 默认无此权限（EPERM）；
#      snap 需要 snapcraft，deb 需要 Ruby 的 fpm，Windows 上都没有。
#   2) better-sqlite3 是原生模块，在 Windows 上编译出的 .node 是 PE 格式，
#      直接打进 Linux 包会导致应用一启动就崩。必须在 Linux 上重新编译成 ELF。
#
# 用法（在项目根目录执行）：
#   npm run build:linux:wsl              # 完整流程
#   npm run build:linux:wsl -- --skip-deps   # 跳过 npm install（依赖没变时更快）
#
# 可用环境变量：
#   WSL_BUILD_DIR  构建工作目录，默认 ~/electron-notebook
#   WSL_TARGETS    打包目标，默认 "AppImage deb"

set -euo pipefail

SRC="${WSL_SRC_DIR:-$PWD}"
DST="${WSL_BUILD_DIR:-$HOME/electron-notebook}"
TARGETS="${WSL_TARGETS:-AppImage deb}"
SKIP_DEPS=false

for arg in "$@"; do
  case "$arg" in
    --skip-deps) SKIP_DEPS=true ;;
    -h|--help)   sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "未知参数: $arg" >&2; exit 1 ;;
  esac
done

step() { printf '\n========== %s ==========\n' "$1"; }
die()  { echo "错误: $*" >&2; exit 1; }

# ---------------------------------------------------------------- 前置检查
step "[0/6] 环境检查"

[ -f "$SRC/package.json" ] || die "在 $SRC 找不到 package.json，请从项目根目录运行"

export PATH="$HOME/node/bin:$PATH"
command -v node >/dev/null 2>&1 || die "WSL 里没装 Node。请先执行文档 docs/build-linux.md 里的安装步骤"
command -v npm  >/dev/null 2>&1 || die "WSL 里没装 npm"

for tool in rsync gcc make python3; do
  command -v "$tool" >/dev/null 2>&1 \
    || die "WSL 里缺少 $tool。请执行: sudo apt-get install -y build-essential rsync python3"
done

# DNS 预检。WSL 的 systemd-resolved 出问题时，electron 下载会抛一个很难懂的
# getaddrinfo EAI_AGAIN，这里提前拦下来并给出可操作的提示。
if ! getent hosts registry.npmmirror.com >/dev/null 2>&1; then
  die "WSL 内 DNS 解析不可用（解析不了 registry.npmmirror.com）。
       请先照 docs/build-linux.md 的『修复 DNS』步骤配置 systemd-resolved。"
fi

echo "发行版 : $(. /etc/os-release && echo "$PRETTY_NAME")"
echo "Node   : $(node -v)   npm: $(npm -v)"
echo "源码   : $SRC"
echo "构建目录: $DST"

# ---------------------------------------------------------------- 同步源码
step "[1/6] 同步源码到 WSL 文件系统"

# 必须构建在 WSL 自己的文件系统上：/mnt/ 是跨系统的挂载，
# 在上面编译原生模块会非常慢甚至失败。
mkdir -p "$DST"
rsync -a --delete \
  --exclude 'node_modules/' \
  --exclude 'dist/' \
  --exclude 'out/' \
  --exclude '.git/' \
  --exclude '.eslintcache' \
  "$SRC/" "$DST/"

echo "同步完成 -> $DST"
cd "$DST"

# ---------------------------------------------------------------- 国内镜像
step "[2/6] 配置镜像加速"
npm config set registry https://registry.npmmirror.com
export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
export ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/

# ---------------------------------------------------------------- 安装依赖
if [ "$SKIP_DEPS" = true ]; then
  step "[3/6] 跳过依赖安装（--skip-deps）"
else
  step "[3/6] 安装依赖（会为 Linux 重新编译 better-sqlite3）"
  # postinstall 的 electron-builder install-app-deps 会把原生模块
  # 重编译成当前平台的 .node —— 这是拿到 ELF 的关键一步
  npm install --no-audit --no-fund
fi

# ---------------------------------------------------------------- 架构校验
step "[4/6] 校验 better-sqlite3 架构"

NODE_FILE=$(find node_modules/better-sqlite3 -name 'better_sqlite3.node' 2>/dev/null | head -1)
[ -n "$NODE_FILE" ] || die "找不到 better_sqlite3.node，依赖可能没装全"

MAGIC=$(od -An -tx1 -N4 "$NODE_FILE" | tr -d ' \n')
echo "$NODE_FILE"
echo "魔数 = $MAGIC"
case "$MAGIC" in
  7f454c46) echo "✓ ELF 文件，Linux 可正常加载" ;;
  4d5a*)    die "仍是 Windows PE 文件，Linux 包会一启动就崩。删掉 node_modules 重装" ;;
  *)        die "未知格式，请检查构建环境" ;;
esac

# ---------------------------------------------------------------- 构建
step "[5/6] 构建 + 打包（target: $TARGETS）"
npm run build
# shellcheck disable=SC2086
npx electron-builder --linux $TARGETS

# ---------------------------------------------------------------- 产物
step "[6/6] 收集产物"

mkdir -p "$SRC/dist"
FOUND=0
for f in "$DST"/dist/*.AppImage "$DST"/dist/*.deb "$DST"/dist/*.tar.gz; do
  [ -e "$f" ] || continue
  cp -v "$f" "$SRC/dist/"
  FOUND=1
done
[ "$FOUND" -eq 1 ] || die "没有找到任何产物，请检查上一步日志"

echo
echo "完成。产物已拷贝到 $SRC/dist"
ls -lh "$SRC/dist" | tail -n +2
