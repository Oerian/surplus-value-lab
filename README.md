# 剩余价值实验室（The Surplus Value Lab）

《马克思主义基本原理》课程 Web 交互式教学模拟实验与多媒体课程演示系统。以 1930 年代上海搪瓷厂为模拟背景，围绕商品两因素、剩余价值生产、资本有机构成、利润率趋向下降规律与社会总资本实现问题，提供可实时交互的可视化实验环境。

## 在线演示地址

- **课程统一入口**：http://47.115.113.1:8080/
- **剩余价值实验室（在线游玩）**：http://47.115.113.1:8080/lab/
- **课程短片与课堂演示页**：http://47.115.113.1:8080/video/
- **作品演示与教学介绍视频（Remotion 1080p）**：[demo/surplus-value-lab-showcase.mp4](demo/surplus-value-lab-showcase.mp4)（配套字幕 [showcase-subtitles.zh.srt](demo/showcase-subtitles.zh.srt) 与配音逐字稿 [voiceover-script.md](demo/voiceover-script.md)）
- **实机操作录屏**：[demo/live-walkthrough.mp4](demo/live-walkthrough.mp4)

> 支持桌面端与手机端浏览器直接打开，结算页自动接入在线班级统计接口（`/api/stats`）。

---

## 实机画面预览

### 1. 统一课程入口与实验室全景

| 统一导航入口 | 实验室全景（工厂 / 劳动者 / 市场） |
| :---: | :---: |
| ![统一导航入口](docs/screenshots/01-portal-desktop.png) | ![实验室全景](docs/screenshots/02-lab-overview.png) |

### 2. 近景动画与《资本论》原典研读

| 近景视角（冲床 / 饭桌 / 商店与滞销水牌） | 原典研读与交互对照实验 |
| :---: | :---: |
| ![近景视角](docs/screenshots/03-lab-closeup.png) | ![原典研读](docs/screenshots/04-lab-reading.png) |

### 3. 结算报告与移动端自适应

| 结算单与全班结局分布 | 手机端自适应实机画面 |
| :---: | :---: |
| ![结算报告](docs/screenshots/05-lab-result.png) | ![手机端界面](docs/screenshots/06-lab-mobile.png) |

---

## 核心特性

1. **三视角数据驱动动画**
   - **工厂视角**：全景与近景双镜头切换；冲床拉深成型、飞轮、连杆与传送带步进同步，节拍随自动化设备投入实时变化；过度疲劳触发停工时机器真正停转。
   - **劳动者视角**：24 小时工时表盘、日薪与家庭生活开销对比、饭桌菜式与结余银元实时联动。
   - **市场视角**：码头起重机“抓箱—装船—放货—空钩返回”闭环动画与出货滚轮轨；商店银柜落币、杯具递出、动态积压木箱与 30% 危机警戒水牌。
2. **《资本论》原典研读与交互微实验（10 篇）**
   - 覆盖《资本论》第一、二、三卷核心专题（含「利润率趋向下降」「社会总资本的实现」）。
   - 根据玩家每轮操作自动顺延触发未读专题，内置 3 组不影响本局数据的交互式公式对照沙盒。
3. **跨局图鉴与班级统计**
   - 内置 16 项突发事件、24 项季度措施、12 项实验室成就与 9 种经营结局。
   - 本地 `localStorage` 自动保存历史成就、结局图鉴与答题记录；结算页实时上报并汇总全班结局分布。

---

## 仓库目录结构

```text
.
├── lab/                  # 《剩余价值实验室》前端（React + TypeScript + Vite）与统计后端
│   ├── src/              # 经济仿真引擎、SVG 动画组件、原典研读与界面样式
│   ├── server/           # Node.js /api/stats 统计服务
│   └── tests/            # 18 项经济公式、事件、成就与原典单元测试
├── portal/               # 统一双端导航首页
├── deploy/               # 生产环境 Nginx 配置与轻量 Python 统计服务
├── docs/screenshots/     # 桌面端与手机端实机运行截图
└── demo/                 # 系统实机操作演示视频（MP4）
```

---

## 本地运行与测试

环境要求：Node.js 20+。

```bash
cd lab
npm install

# 运行 18 项单元测试
npm test

# 启动本地开发服务器
npm run dev

# 类型检查与生产构建
npm run build
```

如需本地启用班级统计接口：

```bash
cd lab
node server/index.js
```

## 开源协议

本项目基于 [MIT License](LICENSE) 开源，仅供课程学习、教学演示与二次开发参考。
