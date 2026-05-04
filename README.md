# 麻将计分助手

这是一个微信原生小程序，用于四人麻将局内计分。首页按东、南、西、北十字布局展示玩家分数，支持杠、自摸、点炮计分、历史记录、修改记录、删除记录和重置分数。

## 项目结构

```
miniprogram-1/
├── app.js              # 小程序入口逻辑
├── app.json            # 小程序全局配置
├── app.wxss            # 小程序全局样式
├── pages/              # 页面目录
│   └── index/          # 麻将计分主页面
│       ├── index.js    # 计分、历史记录和本地存储逻辑
│       ├── index.json  # 页面配置
│       ├── index.wxml  # 页面结构
│       └── index.wxss  # 页面样式
├── sitemap.json        # 站点地图配置
└── project.config.json # 项目配置文件
```

## 功能特性

- 四人分数面板，默认每家 20 分
- 支持杠大 8 分、杠小 6 分、自摸 4/3/2 分、点炮 4/2 分
- 点炮时选择放炮玩家，自动计算赢家、放炮者和其他玩家分数
- 历史记录最多保存 50 条，支持修改和删除单局记录
- 分数和历史记录保存在微信本地 storage 中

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

## 本地存储

- `mahjong_scores`: 当前四名玩家分数
- `mahjong_history`: 最近 50 局历史记录和每局分数变化

## Git 注意事项

- `project.private.config.json`、`.DS_Store`、根目录 `/logs/`、`*.log` 和依赖目录不进入版本控制
- 小程序页面文件需要正常纳入 Git，避免 clone 后缺页

## 开发规范

- 使用 ES6 语法
- 遵循微信小程序官方开发规范
- 代码已配置代码压缩和优化

## 作者

**kerw1nxu**

- GitHub: [@kerw1nxu](https://github.com/kerw1nxu)

## 许可证

MIT
