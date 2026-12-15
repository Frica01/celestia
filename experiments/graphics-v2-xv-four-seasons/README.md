# CELESTIA · GRAPHICS STUDIO V2 XV · 四时仙境

独立实验候选；不修改 main、正式发布入口或任何 Skill。

## 本轮多轨工作

三个轨道先各自形成独立 GLSL 资产，再集成到单文件离线展示页：
- `tracks/summer.glsl`：荷叶切口、叶脉与独立花瓣/花心 SDF。
- `tracks/snow.glsl`：雪峰层叠肩部、风蚀微纹理和随时间漂移的云带。
- `tracks/spring.glsl`：枝干胶囊体、簇状花瓣与江面月光波纹。

## 集成场景

- 萤火夏夜：程序化树干与分枝、椭球簇状树冠、荷叶/荷花细节、波动水面、萤火与水面高光。
- 昆仑雪巅：多重山脊和肩部、冰雪分层着色、风蚀微纹理、冷色大气透视、风向雪粒和云带。
- 春江花月：程序化枝干与花簇、花色变化、旋转花瓣、春江波面、月影光带和花色水光。
- 鼠标/单指拖动观察、滚轮/双指捏合缩放；处理 pointercancel。
- 单文件 WebGL2；不依赖 CDN、远程字体、外部图片或运行时网络资源。

## 静态回读核验

已回读三份独立 GLSL 轨道和集成 HTML，确认每条轨道的辅助函数均被主场景调用，三境入口、WebGL2、触控交互及离线结构保留。

## 证据边界

这是源码结构核验，不是浏览器真实渲染验收。尚未取得截图、实体 GPU timer query、RAF P50/P95/P99、移动设备实测、完整断网实测或资源释放数据。不得将静态检查描述为艺术通过、性能通过或真人验收。程序化几何仍是艺术代理，尚非高精度摄影测量/成熟扫描资产。

## 下一步

真实浏览器渲染三境固定机位，检查 shader 编译、树/花/荷叶轮廓、雪峰层次、水面高光和粒子运动；记录浏览器/设备/GPU、错误日志、GPU timer query 可用性及 CPU RAF 分位数，再决定是否继续精修或回退。


## Browser evidence runner

`.github/workflows/four-seasons-browser-render.yml` runs Chromium headless for all three scenes and uploads screenshots plus browser/RAF/WebGL diagnostics. The runner uses SwiftShader in CI; its frame timings are software-renderer diagnostics, not a physical GPU benchmark. The timer-query extension availability is recorded separately.
