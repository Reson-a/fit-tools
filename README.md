# FIT File Tools

在浏览器里打开、编辑、转换 Garmin **`.FIT`** 活动文件的本地工具站。数据只在你的电脑上处理，不会上传到服务器。

本项目在能力上对标 [FIT File Tools](https://www.fitfiletools.com/)，为自托管实现，**与上述网站及 Garmin 无隶属关系**，仅供个人备份与格式处理。

## 技术栈

- **Vue 3** + **TypeScript** + **Vite 5**
- **Vue Router**：每个工具独立路由
- **@garmin/fitsdk**：FIT 解码 / 编码
- **Leaflet** + OpenStreetMap：起点延长（地图画线）

## 功能一览

| 路由 | 说明 |
|------|------|
| `/` | 首页，进入各工具 |
| `/adjuster` | 时间调整：整体平移活动时间 |
| `/combiner` | 合并多个 FIT，按时间衔接 |
| `/changer` | 修改设备/厂商/产品信息 |
| `/convert` | 导出 GPX、TCX、JSON、CSV |
| `/remover` | 按时间段删除 `record` 点 |
| `/merger` | 从另一个 FIT 合并 HR/GPS/功率等字段 |
| `/debug` | FIT Inspector：按序浏览消息 |
| `/ctf` | 异常时间修复：强制单调递增时间戳 |
| `/stripper` | 从 `record` 中剥离指定字段 |
| `/booster` | 功率缩放与偏移 |
| `/breakremover` | 大间隔处插入合成点 |
| `/peak` | 功率或心率削峰 |
| `/extender` | 在地图上补画起点轨迹并写回 FIT |
| `/elevation` | 按目标总爬升缩放海拔 |

## 快速开始

```bash
npm install
npm run dev
```

浏览器访问终端里提示的本地地址（默认多为 `http://localhost:5173/`）。

```bash
npm run build   # 生产构建
npm test        # Vitest 单元测试
npm run lint    # ESLint
```

## 仓库

<https://github.com/Reson-a/fit-tools>

## 许可与地图

地图瓦片使用 OpenStreetMap，请遵守 [OSM 使用与署名规范](https://www.openstreetmap.org/copyright)。

FIT 相关协议与 SDK 以 **@garmin/fitsdk** 随附的 Garmin 许可为准。
