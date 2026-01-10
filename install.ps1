# PowerShell installation script for MiniCode
$ErrorActionPreference = "Stop"

Write-Host "🚀 正在安装 MiniCode..." -ForegroundColor Cyan

# 检查 Bun 是否安装
if (-not (Get-Command bun -ErrorAction SilentlyContinue)) {
    Write-Host "❌ 未检测到 Bun，正在安装..." -ForegroundColor Yellow
    powershell -ExecutionPolicy Bypass -c "irm https://bun.sh/install.ps1 | iex"
    $env:PATH = "$env:USERPROFILE\.bun\bin;$env:PATH"
    # 刷新环境变量
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}

# 设置安装目录
$InstallDir = "$env:USERPROFILE\.minicode"
$RepoUrl = "https://github.com/fak111/minicode.git"

# 克隆或更新仓库
if (Test-Path $InstallDir) {
    Write-Host "📦 更新 MiniCode..." -ForegroundColor Cyan
    Set-Location $InstallDir
    git pull
} else {
    Write-Host "📦 下载 MiniCode..." -ForegroundColor Cyan
    git clone $RepoUrl $InstallDir
    Set-Location $InstallDir
}

# 安装依赖
Write-Host "📥 安装依赖..." -ForegroundColor Cyan
bun install

# 创建脚本包装器
$BinDir = "$env:USERPROFILE\AppData\Local\bin"
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null

# 创建 PowerShell 包装脚本
$WrapperScript = @"
`$scriptPath = Join-Path `$env:USERPROFILE ".minicode\src\cli.ts"
`$scriptDir = Split-Path `$scriptPath -Parent
Set-Location `$scriptDir
& bun `$scriptPath `$args
"@

$WrapperPath = Join-Path $BinDir "minicode.ps1"
$WrapperScript | Out-File -FilePath $WrapperPath -Encoding UTF8

# 创建批处理文件（用于 cmd）
$BatchScript = @"
@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%USERPROFILE%\AppData\Local\bin\minicode.ps1" %*
"@

$BatchPath = Join-Path $BinDir "minicode.cmd"
$BatchScript | Out-File -FilePath $BatchPath -Encoding ASCII

Write-Host ""
Write-Host "✅ MiniCode 安装完成！" -ForegroundColor Green
Write-Host ""
Write-Host "📝 下一步：" -ForegroundColor Yellow
Write-Host "   1. 将以下路径添加到系统 PATH 环境变量：" -ForegroundColor Yellow
Write-Host "      $BinDir" -ForegroundColor Cyan
Write-Host ""
Write-Host "   2. 设置 API Key：" -ForegroundColor Yellow
Write-Host "      `$env:OPENAI_API_KEY='your-api-key'" -ForegroundColor Cyan
Write-Host ""
Write-Host "   3. 重新打开终端，然后运行：" -ForegroundColor Yellow
Write-Host "      minicode" -ForegroundColor Cyan
Write-Host ""
