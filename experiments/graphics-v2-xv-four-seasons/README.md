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


## 实际浏览器证据（RUN #11）

- GitHub Actions run：`49442006031`，结论 success。
- 浏览器：Chromium 160.0.8195.19；WebGL2 初始化成功；Shader 编译错误 0；页面/控制台异常 0。
- 三境截图与 JSON 报告已上传为 artifact `four-seasons-browser-evidence`（artifact ID `16833836517`）。
- CI 使用 SwiftShader 软件渲染，视口 640×400、deviceScaleFactor 0.5；不是实体 GPU 或手机性能测试。
- RAF 采样：P50 83.3ms、P95 166.7ms、P99 316.7ms、最大 3549.8ms。该软件渲染结果显示负载偏高，但不能直接外推到用户 GPU。
- Timer Query 扩展可用性为 true；本轮只检测扩展，不代表已采集 GPU elapsed time。
- 目视：夏夜树冠颜色已有改善但仍偏团簇代理；雪巅轮廓仍较几何化；春江花色更清楚但枝叶层次仍不足。艺术验收未通过，性能验收未通过，不合并、不部署。

## 当前冻结建议

保留本分支作为可复现实验候选；后续优先把高成本重复 SDF 转为低成本局部几何/分层渲染，并重做自然资产轮廓与场景构图。先证明质量与性能同时改善，再继续扩展。
