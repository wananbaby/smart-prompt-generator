# 对话式 AI 视频 Prompt 构建助手

一个基于 React + TypeScript + Vite 开发的对话式 AI 视频 Prompt 构建助手，支持多种大模型平台，帮助用户轻松创建专业的视频提示词。

## ✨ 功能特性

- **多平台大模型支持**：集成了 OpenAI、DeepSeek 和豆包平台的 API，用户可以根据需要选择不同的大模型
- **双模式引导**：提供「小白模式」和「专业模式」，根据用户专业程度提供相应的引导
- **智能对话流程**：通过多轮对话逐步收集用户需求，生成完整的视频 Prompt
- **响应式设计**：适配不同屏幕尺寸，提供良好的用户体验
- **配置持久化**：使用 localStorage 保存用户配置，下次打开时自动恢复
- **模拟模式**：无需 API 密钥也可以体验完整功能

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装和运行

1. **克隆项目**

```bash
git clone <项目地址>
cd video-prompt-assistant
```

2. **安装依赖**

```bash
npm install
```

3. **启动开发服务器**

```bash
npm run dev
```

4. **构建生产版本**

```bash
npm run build
```

## 🔧 大模型配置

### 支持的平台

- **OpenAI**：使用 GPT 系列模型
- **DeepSeek**：使用 DeepSeek 大模型
- **豆包**：使用字节跳动的豆包大模型

### 配置步骤

1. 在应用首页点击「配置大模型」按钮
2. 选择您想要使用的大模型平台
3. 输入对应的 API 密钥
4. （可选）修改模型名称，使用默认模型即可
5. 点击「保存配置」完成设置

### 获取 API 密钥

- **OpenAI**：[https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- **DeepSeek**：[https://platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys)
- **豆包**：[https://console.moonshot.cn/account/keys](https://console.moonshot.cn/account/keys)

## 📁 项目结构

```
video-prompt-assistant/
├── src/
│   ├── components/     # 组件目录
│   ├── hooks/          # 自定义钩子
│   ├── services/       # 服务层
│   ├── types/          # 类型定义
│   ├── App.tsx         # 应用主组件
│   ├── App.css         # 应用样式
│   └── main.tsx        # 入口文件
├── public/             # 静态资源
├── package.json        # 项目配置
├── tsconfig.json       # TypeScript 配置
└── vite.config.ts      # Vite 配置
```

## 🎯 使用流程

1. **选择用户类型**：根据您的专业程度选择「小白模式」或「专业模式」
2. **配置大模型**：选择并配置您想要使用的大模型平台
3. **对话引导**：按照 AI 的引导，逐步回答关于视频创作的问题
4. **生成 Prompt**：完成对话后，系统会自动生成完整的视频 Prompt
5. **复制使用**：复制生成的 Prompt 到您的视频生成工具中使用

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来帮助改进这个项目！

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，欢迎联系我们。

---

**版本**：2.0.0
**更新日期**：2026-02-25
**功能亮点**：新增 DeepSeek 和豆包大模型平台支持
