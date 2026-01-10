#!/bin/bash
set -e

echo "🚀 正在安装 MiniCode..."

# 检查 Bun 是否安装
if ! command -v bun &> /dev/null; then
    echo "❌ 未检测到 Bun，正在安装..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
fi

# 设置安装目录
INSTALL_DIR="$HOME/.minicode"
REPO_URL="https://github.com/fak111/minicode.git"

# 克隆或更新仓库
if [ -d "$INSTALL_DIR" ]; then
    echo "📦 更新 MiniCode..."
    cd "$INSTALL_DIR"
    git pull
else
    echo "📦 下载 MiniCode..."
    git clone "$REPO_URL" "$INSTALL_DIR"
    cd "$INSTALL_DIR"
fi

# 安装依赖
echo "📥 安装依赖..."
bun install

# 创建符号链接到 PATH
BIN_DIR="$HOME/.local/bin"
mkdir -p "$BIN_DIR"
ln -sf "$INSTALL_DIR/src/cli.ts" "$BIN_DIR/minicode"
chmod +x "$INSTALL_DIR/src/cli.ts"

# 确保 PATH 包含 ~/.local/bin
if [[ ":$PATH:" != *":$BIN_DIR:"* ]]; then
    echo ""
    echo "⚠️  请将以下内容添加到你的 shell 配置文件 (~/.bashrc, ~/.zshrc 等):"
    echo "export PATH=\"\$HOME/.local/bin:\$PATH\""
    echo ""
    echo "然后运行: source ~/.zshrc  # 或 source ~/.bashrc"
    echo ""
fi

echo "✅ MiniCode 安装完成！"
echo ""
echo "📝 下一步："
echo "   1. 设置 API Key: export OPENAI_API_KEY='your-api-key'"
echo "   2. 运行: minicode"
echo ""
