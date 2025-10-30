#!/bin/bash

echo "🚀 设置Git仓库连接到美团内部仓库..."

# 检查是否安装了Xcode命令行工具
if ! xcode-select -p &> /dev/null; then
    echo "❌ 需要先安装Xcode命令行工具"
    echo "请运行: xcode-select --install"
    echo "安装完成后重新运行此脚本"
    exit 1
fi

# 初始化Git仓库
echo "📁 初始化Git仓库..."
git init

# 添加所有文件
echo "📝 添加文件到暂存区..."
git add .

# 创建初始提交
echo "💾 创建初始提交..."
git commit -m "初始提交：CatPaw参数化网格工具 - 现代化UI设计"

# 添加远程仓库
echo "🔗 添加远程仓库..."
git remote add origin ssh://git@git.sankuai.com/~zhuyichen03/yichen.git

# 设置主分支
echo "🌿 设置主分支..."
git branch -M main

# 推送到远程仓库
echo "🚀 推送到远程仓库..."
git push -u origin main

echo "✅ Git仓库设置完成！"
echo "📂 远程仓库: ssh://git@git.sankuai.com/~zhuyichen03/yichen.git"
echo "🌿 主分支: main"
