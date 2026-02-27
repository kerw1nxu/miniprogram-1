# 微信小程序项目

这是一个基础的微信小程序项目，使用微信原生开发框架构建。

## 项目结构

```
miniprogram-1/
├── app.js              # 小程序入口逻辑
├── app.json            # 小程序全局配置
├── app.wxss            # 小程序全局样式
├── pages/              # 页面目录
│   ├── index/          # 首页
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   └── logs/           # 日志页面
│       ├── logs.js
│       ├── logs.json
│       ├── logs.wxml
│       └── logs.wxss
├── utils/              # 工具函数
├── sitemap.json        # 站点地图配置
└── project.config.json # 项目配置文件
```

## 功能特性

- **首页 (index)**: 小程序主页面
- **日志页 (logs)**: 查看小程序启动日志

## 技术栈

- **框架**: 微信小程序原生框架
- **样式**: WXSS (WeiXin Style Sheets)
- **组件**: 使用 glass-easel 组件框架

## 快速开始

### 环境要求

- 微信开发者工具
- 微信账号

### 运行项目

1. 克隆项目
```bash
git clone https://github.com/kerw1nxu/miniprogram-1.git
```

2. 使用微信开发者工具打开项目目录

3. 点击"编译"按钮运行小程序

## 开发规范

- 使用 ES6 语法
- 遵循微信小程序官方开发规范
- 代码已配置代码压缩和优化

## 作者

**kerw1nxu**

- GitHub: [@kerw1nxu](https://github.com/kerw1nxu)

## 许可证

MIT
