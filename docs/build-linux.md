# 🐧 Linux 打包指南

> 本文说明如何为「小鹿记」构建 Linux 安装包。
> **一句话结论：Linux 包必须在 Linux 上构建**，Windows 上直接跑 `electron-builder --linux` 一定会失败，且失败方式具有迷惑性。

---

## 📑 目录

- [为什么不能在 Windows 上直接打包](#为什么不能在-windows-上直接打包)
- [一次性环境准备](#一次性环境准备)
- [日常使用](#日常使用)
- [产物说明](#产物说明)
- [构建脚本做了什么](#构建脚本做了什么)
- [常见问题排查](#常见问题排查)
- [备选方案：CI 自动构建](#备选方案ci-自动构建)

---

## 为什么不能在 Windows 上直接打包

`package.json` 里有两个脚本，长得几乎一样，但**只有 WSL 那个能用**：

```jsonc
"build:linux":      "npm run build && electron-builder --linux"  // ❌ 在 Windows 上必失败
"build:linux:wsl":  "wsl -d Ubuntu-22.04 --exec bash ./scripts/build-linux-wsl.sh"  // ✅
```

原因有三层，从表面到致命：

### 第 1 层：Windows 缺 Linux 打包工具链（报错会直接暴露）

| 目标格式 | 需要什么 | Windows 上的结果 |
|---|---|---|
| `AppImage` | 创建**符号链接**的权限 | `EPERM: operation not permitted, symlink ...` |
| `snap` | `snapcraft` | 不可用 |
| `deb` | Ruby 的 `fpm` | `Exit code: ENOENT. spawn fpm ENOENT` |

AppImage 格式本质上是把目录树用符号链接组织起来，Windows 默认不给普通用户这个权限。
可以在「设置 → 系统 → 开发者选项 → 开发人员模式」里打开，但**打开也没用**，因为还有下一层。

### 第 2 层：原生模块架构不匹配（报错不会暴露，拿到的是坏包）⚠️

这是最危险的坑。`better-sqlite3` 是原生模块，它的 `.node` 二进制是**按平台编译**的：

```
Windows 编译产物:  4D 5A 90 00  →  MZ 头，PE 格式，Linux 无法加载
Linux 编译产物:    7F 45 4C 46  →  ELF 格式
```

而 `electron-builder.yml` 里如果设了 `npmRebuild: false`，它会**直接复制本机的 `node_modules`**，
于是 Windows 的 `.node` 被原样打进 Linux 包。

结果：包能顺利打出来，看起来一切正常，但用户双击启动就崩溃——
因为主进程第一件事就是 `runMigrations()`，加载 `better-sqlite3` 直接抛错。

> 本项目已把 `npmRebuild` 改为 `true`。但**这只能保证在目标平台上重编译**，
> 跨平台打包依然无能为力，所以还是必须在 Linux 上构建。

### 第 3 层：结论

| 做法 | 结果 |
|---|---|
| Windows 上 `electron-builder --linux` | ❌ 工具链缺失 |
| 开开发者模式后在 Windows 上构建 AppImage | ❌ 原生模块是 PE，包是坏的 |
| 在 WSL2 里构建 | ✅ |
| 在真正的 Linux / CI 里构建 | ✅ |

---

## 一次性环境准备

### 前置条件

Windows 上需要已安装 **WSL2**，并且装好一个发行版。本项目验证过的组合：

```
Windows 10 19045 (22H2)
WSL2 + Ubuntu-22.04
```

如果你用的发行版不是 `Ubuntu-22.04`，需要改 `package.json` 里的 `build:linux:wsl` 脚本：

```jsonc
"build:linux:wsl": "wsl -d <你的发行版名> --exec bash ./scripts/build-linux-wsl.sh"
```

### 三步安装

在 **PowerShell** 里依次执行（WSL 里的 `sudo` 需要密码而非交互终端进不去，
所以 apt 步骤用 `-u root` 免密通道，Node 则完全不碰 sudo）：

**① 修复 DNS**（WSL 解析不了域名时必做，否则后面全部卡死）

Ubuntu 22.04 的 WSL 默认启用 `systemd-resolved`，它会接管 `/etc/resolv.conf`。
所以**正确做法是配置 resolved，而不是直接改 `/etc/resolv.conf`**——后者在 WSL 重启后
会连文件本身都消失（因为 `generateResolvConf` 的设置此时才生效）。

```powershell
wsl -d Ubuntu-22.04 -u root -- bash -lc "printf '[Resolve]\nDNS=223.5.5.5 119.29.29.29\nFallbackDNS=223.5.5.5 119.29.29.29\nDNSStubListener=yes\n' > /etc/systemd/resolved.conf; systemctl restart systemd-resolved; grep -q generateResolvConf /etc/wsl.conf || printf '\n[network]\ngenerateResolvConf = false\n' >> /etc/wsl.conf; [ -e /etc/resolv.conf ] || ln -s /run/systemd/resolve/stub-resolv.conf /etc/resolv.conf"
```

验证：

```powershell
wsl -d Ubuntu-22.04 --exec bash -lc "getent hosts registry.npmmirror.com && echo DNS_OK"
```

> 这一步是持久的，重启 WSL 后依然有效。

**② 编译工具链**

```powershell
wsl -d Ubuntu-22.04 -u root -- bash -lc "export DEBIAN_FRONTEND=noninteractive; apt-get update -qq; apt-get install -y -qq build-essential python3 rsync"
```

| 包 | 用途 |
|---|---|
| `build-essential` | gcc / make，编译 `better-sqlite3` 必需 |
| `python3` | node-gyp 依赖 |
| `rsync` | 同步源码时删除已移除的文件 |

**③ Node.js 22**

Vite 7 要求 Node ≥ 20.19，用官方 tarball 装到 `~/node`，不需要 sudo：

```powershell
wsl -d Ubuntu-22.04 -- bash -lc 'set -e; V=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/ | grep -o "node-v22[0-9.]*-linux-x64.tar.xz" | head -1); curl -fsSL "https://nodejs.org/dist/latest-v22.x/$V" -o /tmp/node.tar.xz; mkdir -p ~/node; tar -xJf /tmp/node.tar.xz -C ~/node --strip-components=1; ~/node/bin/node -v'
```

可选：把 Node 加进 PATH，这样在 WSL 里直接敲 `node` 也能用（构建脚本本身不依赖这行）

```powershell
wsl -d Ubuntu-22.04 -- bash -lc "echo 'export PATH=`$HOME/node/bin:`$PATH' >> ~/.bashrc"
```

### 验证

```powershell
wsl -d Ubuntu-22.04 --exec bash -lc "gcc --version | head -1; make --version | head -1; ~/node/bin/node -v"
```

看到 gcc / make / node 三行输出就绪了。

---

## 日常使用

改完代码后，在项目根目录：

```powershell
npm run build:linux:wsl
```

产物会自动拷贝回 `dist\`：

```
dist\electron-notebook-1.0.2.AppImage        免安装，双击即用
dist\electron-notebook_1.0.2_amd64.deb       sudo dpkg -i 安装
```

### 常用变体

```powershell
# 依赖没变时跳过 npm install（快很多）
npm run build:linux:wsl -- --skip-deps

# 只打 AppImage
$env:WSL_TARGETS = "AppImage"; npm run build:linux:wsl

# 指定 WSL 里的构建目录
$env:WSL_BUILD_DIR = "~/xiaoluji-build"; npm run build:linux:wsl
```

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `WSL_BUILD_DIR` | `~/electron-notebook` | WSL 内的构建工作目录 |
| `WSL_TARGETS` | `AppImage deb` | 传给 `electron-builder --linux` 的目标 |
| `WSL_SRC_DIR` | 当前目录 | 源码位置，一般不用改 |

---

## 产物说明

| 文件 | 大小（约） | 安装方式 |
|---|---|---|
| `*.AppImage` | 156 MB | `chmod +x` 后双击运行，无需安装 |
| `*.deb` | 117 MB | `sudo dpkg -i xxx.deb` |

包体偏大主要来自 Electron 运行时本身，以及 715 KB 的苹方字体子集。

### 在 Ubuntu 上测试

```bash
chmod +x electron-notebook-1.0.2.AppImage
./electron-notebook-1.0.2.AppImage

# 或者装 deb
sudo dpkg -i electron-notebook_1.0.2_amd64.deb
```

---

## 构建脚本做了什么

`scripts/build-linux-wsl.sh` 共 6 步，每步都有独立校验，任何一步失败会立刻中止：

| 步骤 | 动作 |
|---|---|
| 0 | 检查 node / npm / rsync / gcc / make / python3 是否齐备 |
| 1 | `rsync --delete` 把源码同步到 `~/electron-notebook`（WSL 原生文件系统，比 `/mnt/e` 快得多） |
| 2 | 配置 npmmirror 镜像加速 |
| 3 | `npm install`，postinstall 会为 Linux 重编译 `better-sqlite3` |
| 4 | **校验原生模块魔数**：`7f454c46` 才放行，`4d5a` 直接报错中止 |
| 5 | `npm run build` + `electron-builder --linux` |
| 6 | 拷贝产物回 Windows 的 `dist\` |

第 4 步是关键防线：它保证你**永远不会拿到一个"打得出来但跑不了"的包**。
如果哪天你在 Windows 上不小心跑出了包，也可以手动查一下：

```powershell
# PE = 4D 5A（Windows，Linux 上会崩）；ELF = 7F 45 4C 46（正常）
Format-Hex dist\linux-unpacked\resources\app.asar.unpacked\node_modules\better-sqlite3\build\Release\better_sqlite3.node -Count 4
```

> 仓库里的 `.gitattributes` 强制 `*.sh` 用 LF 换行。
> 如果脚本报 `$'\r': command not found`，说明这个文件被转成了 CRLF，执行
> `git add --renormalize .` 重新检出即可。

---

## 常见问题排查

### `EPERM: operation not permitted, symlink`

Windows 缺符号链接权限。**不要**去开开发者模式硬啃——构建必须在 WSL 里跑，
在 WSL 里出现这个错说明你其实没走 `build:linux:wsl`。

### `spawn fpm ENOENT` / `spawn chmod ENOENT`

在 Windows 上构建 deb 的典型报错。改用 `npm run build:linux:wsl`。

### `Could not resolve host` / `getaddrinfo EAI_AGAIN`

WSL DNS 故障，执行上面「一次性环境准备」的 **①**。

> 补充：Ubuntu 22.04 的 WSL 用 `systemd-resolved` 接管 DNS。如果你曾经手工改过
> `/etc/resolv.conf`，WSL 重启后该文件可能整个消失，导致 DNS 完全不可用。
> ① 的做法是配置 resolved，因此能扛得住重启。

构建脚本在第 0 步会做 DNS 预检，这类问题会在最开始就以可读的中文提示报出来，
不会拖到下载 electron 时才崩成一个看不懂的 `EAI_AGAIN`。

### 启动就崩 / `invalid ELF header` / `was compiled against a different Node.js version`

包里混进了 Windows 的原生模块。执行：

```powershell
$env:WSL_BUILD_DIR = "~/xiaoluji-fresh"   # 用一个全新的构建目录
npm run build:linux:wsl                   # 不加 --skip-deps
```

### `npm warn Unknown project config "electron_mirror"`

npm 10 不再识别 `.npmrc` 里的这两个键。它不影响打包（构建脚本已用
`ELECTRON_MIRROR` 环境变量覆盖），想消掉警告可以删掉 `.npmrc` 里的这两行。

---

## 备选方案：CI 自动构建

如果不想每次都在本地起 WSL，可以放到 GitHub Actions 上（Linux runner 原生就是 Linux 环境，
不存在本文档里的任何问题）：

```yaml
name: build-linux
on:
  workflow_dispatch:
  push:
    tags: ['v*']

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - run: npx electron-builder --linux AppImage deb
      - uses: actions/upload-artifact@v4
        with:
          name: linux-packages
          path: dist/*
```

之后给 tag 打 `v1.0.2` 就会自动产出安装包。

---

## 相关文档

- [🛣 改进路线图](./ROADMAP.md) — 功能演进规划
