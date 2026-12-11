# 海上生明月 · 月海初望
海上生明月，天涯共此时。
同源冻结基础 dd5354affdc638698d0a1d89efb49d4cd5122231。独立分支 experiment/world-vi-moonsea-genesis，只新增本境、独立测试与workflow。低视角礁岸、宽阔海平线、实际月体、程序化潮线和月光碎影（非真实反射）、近岸响应；陆地通行、水域禁止。未验不发布，先实际构图，串行合流，不改main、Skill、不用Codex/付费API。原四境不变。初始候选待专项。

## GENESIS I 真实证据与整体艺术修正
{
  "baseline": "f2c5354becc014c93cf59f99175cd894925909d3",
  "ci": 48738840763,
  "artifact": 16498675265,
  "zip_sha256": "99fd8b2f7dd3acade57f4743c36ff91c0d520f81cbf935771d09aa28ac389396",
  "technical": "pass",
  "visual": "flat dark ocean, weak moonlight and repetitive rounded rocks",
  "repair": "vertex-colored ocean surface, broader moving foam, denser stylized moonlight path, emissive moon with alpha halo and quiet stars, rock silhouettes and night palette; no water entry or route changes",
  "prior": {
    "triangles": 18042,
    "meshes": 60,
    "samples": 40,
    "probes": 6561,
    "walkable": 1725,
    "images": 10
  },
  "newDecision": "pending new screenshots and necessary gates"
}
原首轮成功CI不重跑；新候选必要专项。初轮地面误差1.39e-17（公式代理，不等于脚底全面验证）、16资源锁、三天色、双指、静心、低动态、模拟竖屏、释放通过，十图哈希独立核验。真实设备/中文字体及整体艺术未最终验收；原四境、公共文件、其他轨、main、Skill不修改，不部署。


## GENESIS II 实证及局部修正
{
  "candidate": "11659c2f87b72eec3ce51f95cb8e45a85129a466",
  "ci": 48740140803,
  "artifact": 16498352294,
  "geometry": 27604,
  "meshes": 85,
  "probes": 6561,
  "walkable": 1725,
  "unchangedMask": true,
  "frames": 33,
  "images": 10,
  "confirmed": "Moon visible, but reflection rectangular regular strips and dusk halo dark; all three actual waypoints response=0. Hold publication.",
  "fix": "original soft alpha flecks instead of rigid bars, additive halo, tapered uneven foam, local player-followed near-shore crest with 4.4m onset/2.2m blend; retain water exclusion and unchanged walkable bounds, test entry/near/exit/reduced."
}
真实artifact SHA256 198773674ca5ae32bfd37f63c784734f637740b97ab9dcb98a88c4e5a202a66e；10图哈希逐一复算，33移动样本地面公式误差1.39e-17，双指1.991852，原16锁与释放通过。仅修确认问题，新增实际走近/离开/减动态反馈断言，不扩可玩区；原成功CI不重跑、新候选必要专项。未发布，不改其他境、公共文件、main、Skill，不使用Codex/付费API。


## LIVING SEA I · 月下听潮
用户授权海岸延长，42m横向连续可玩、原水域禁行及保护半径保留，新增安全障碍，不做无限生成。沿用真实已发布d98173f/CI48741163644，海岸一波波前进的低浪、随观察位置的柔和月路（非物理反射）、3近表鱼+2跃鱼水花、一叶双人舟及划桨、两处长凳（本境局部原骨骼坐姿+鞋底及长凳接触门禁，原rig.js不改）、原创本地海浪PCM/鱼跃水花声及实际浏览器Analyser。用户手势解锁，背景挂起与退出关闭；低动态冻结生灵动作。有限原型，原海岸景观和角色/手机框架保留，非真人听感或实机保证。独立分支不改其他境、main、Skill，不用Codex/付费API；待真实CI和画面。

## LIVING SEA I 真实实证与视觉修正
{
  "candidate": "8887e4797fe17beef108f6d46da1a81a52fb12cd",
  "ci": 48745262958,
  "artifact": 16501047870,
  "sha256": "a55c55edfb15038e141bfd04e6dc2c3c0ba5592736d974f1ffc59bd03f872868",
  "triangles": 35213,
  "meshes": 147,
  "probes": 14985,
  "walkable": 4856,
  "samples": 228,
  "confirmed": [
    "visible shore end at x19.9",
    "excessive camera shortening near bench and low rocks",
    "moon reflection remains weak in real screenshots"
  ],
  "fix": "extend scenic land only to +/-38m, keep +/-21m playable; use actual conservative obstacle top in camera sweep; brighten and widen existing soft reflected light, no changes to sea life, seat pose, physics, audio or original gates"
}
16图逐一哈希并目视，35213面/147mesh，14985探针4856可走，228移动样本接触公式误差1.39e-17，代理余量.270765，坐姿衣袍最低点对凳面误差2.3e-8米、鞋底地面最小差约.004米；离座原位置恢复。实际鱼跃1.19972m，水花调用4；合成海浪PCM RMS .0278819/peak .164699，水花RMS .0222979/peak .10004，AudioContext运行，实际Analyser RMS .00542121。低动态、双指1.90497、释放通过。未听音色/未验真机。仅修实际视觉不足：可见外岸边、镜头低障碍过保守、月路偏弱；保留原可玩区域、原功能、预算，不重复成功CI，不改其他境/Skill/main，不用付费API/Codex。待新候选真实证据。


## LIVING SEA II 证据基础设施修复
348ba6205344359758099ccf88574a9df5fa7689/CI48745845340：实际执行完16张截图（含长岸、坐姿、鱼跃、水花、昼暮、低动态及竖屏），日志无JS/HTTP错误，最后请求版本断言误写iii而实际boot加载ii，测试输出目录误改ii导致artifact上传失败。原始日志保留，缺失截图不宣称目视已验。仅修测试目录与准确请求版本两个字面量，全部断言、运行源码、缓存版本及预算保持，重新取得该失败候选的必要原始证据，不重复任何成功CI。旧海月仍在线，未部署。
