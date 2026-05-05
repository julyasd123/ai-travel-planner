# AI 旅行规划师

一句话生成完美旅行行程的轻量化 AI 工具。

## 功能特性

- **自然语言输入** - 输入目的地、天数、预算等需求，AI 自动生成完整行程
- **长期偏好记忆** - 保存酒店预算、饮食口味、交通方式、旅行节奏等偏好，自动匹配
- **按天分段行程** - 严格按天数排序景点，标注游玩时长、交通方式和耗时
- **交通智能推荐** - 对比飞机/高铁/市内交通，给出耗时和费用，推荐最优方案
- **住宿精准推荐** - 匹配预算推荐酒店，标注价格区间和位置
- **美食推荐** - 结合饮食偏好推荐当地特色美食
- **费用核算** - 每日费用 + 全程总预算，拆分交通/住宿/餐饮/门票明细
- **行程导出** - 一键导出 Markdown 格式行程文档
- **历史记录** - 保存和查看历史行程，最多 20 条

## 快速开始

1. 克隆或下载项目
2. 用浏览器打开 `index.html`
3. 在「API 设置」中配置你的 API Key 和模型
4. 在「规划行程」中输入旅行需求，点击「生成行程」

## API 配置

支持所有 OpenAI 兼容接口：

| 服务商 | Base URL | 推荐模型 |
|--------|----------|----------|
| OpenAI | https://api.openai.com | gpt-4o-mini |
| DeepSeek | https://api.deepseek.com | deepseek-chat |
| Moonshot | https://api.moonshot.cn | moonshot-v1-8k |
| 通义千问 | https://dashscope.aliyuncs.com/compatible-mode | qwen-turbo |

## 技术栈

- 纯 HTML + CSS + JavaScript，无框架依赖
- LocalStorage 本地存储
- OpenAI 兼容 API 接口
- 响应式设计，支持移动端

## 项目结构

```
├── index.html          # 页面入口
├── css/style.css       # 样式
├── js/
│   ├── app.js          # 主逻辑
│   ├── api.js          # API 调用
│   ├── storage.js      # 本地存储
│   ├── prompt.js       # 提示词工程
│   └── itinerary.js    # 行程渲染
├── assets/
│   └── placeholder.svg # 占位图
└── README.md
```

## 开源协议

MIT License
