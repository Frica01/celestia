# 秋山如画 · 枫径寻秋
停车坐爱枫林晚，霜叶红于二月花。
同源冻结基础 dd5354affdc638698d0a1d89efb49d4cd5122231。独立分支 experiment/world-v-autumn-genesis，只新增本境、独立测试与workflow。曲折秋径、枫林围合到山亭开敞、金红橙树冠、三层远山、落叶邻近响应；连续三角地面，树干代理。未验不发布，先实际构图，串行合流，不改main、Skill、不用Codex/付费API。原四境不变。初始候选待专项。

## GENESIS I 真实证据与整体艺术修正
{
  "baseline": "53e55255c05cc742e89902864525fcdaf357d54c",
  "ci": 48738828444,
  "artifact": 16497887349,
  "zip_sha256": "f5f48bf58861ad31176d05db65272b6e32208a54c992f3683d264e759af5a65d",
  "technical": "pass",
  "visual": "uniform spherical canopies and linear visual rhythm; dusk harsh yellow and distant layers weak",
  "repair": "asymmetric lobed crown geometry and true lobed fallen leaves, side hill relief, varied canopy palette, lower viewing angle, more legible layered ridges and pavilion details; original walkable bounds and trunk placements retained",
  "prior": {
    "triangles": 45144,
    "meshes": 56,
    "samples": 25,
    "probes": 6561,
    "walkable": 964,
    "images": 10
  },
  "newDecision": "pending new screenshots and necessary gates"
}
原首轮成功CI不重跑；新候选必要专项。初轮地面误差1.39e-17（公式代理，不等于脚底全面验证）、16资源锁、三天色、双指、静心、低动态、模拟竖屏、释放通过，十图哈希独立核验。真实设备/中文字体及整体艺术未最终验收；原四境、公共文件、其他轨、main、Skill不修改，不部署。


## LONG ROAD I · 古道天涯
用户明确授权秋山延长。原15m→50m连续走廊，旧宽及角色净空保留；非无限，先证真实旅程，远景不可进入。红叶古道→老树藤蔓昏鸦与瘦马→远河孤烟落日；原创低模动物，不可骑乘；7只大雁按V字编队从地面抬升，近古道触发、本地WebAudio合成鸟鸣非真实录音，减少动态不触发，音量开关及生命周期。为了保持65000面，远处枫冠边缘装饰扇片每组10→5，保留原树体。原地形、旧通行范围及原操作保留并新增扩展验证；实际画面、音色、真机尚未验。独立分支，不改海月/公共文件、main、Skill，不用Codex、付费API。


## LONG ROAD I 首次预算失败与精准修复
{
  "candidate": "c94d7831a9daf9af9031e4377b553393d31d5bf8",
  "ci": 48743335965,
  "artifact": 16499951790,
  "zip_sha256": "ade06964666d4b0b0b00ee196665ffffb0807fdd5275b18f50735ae4fb974e8f",
  "triangles": 73350,
  "meshCount": 115,
  "reason": "actual renderer over original 65000 budget, initial position valid, zero errors, route not tested",
  "fix": "keep exact .5 m triangulation across entire playable strip, reduce outer terrain grid, path overlay lateral samples, thin tube tessellation, distant dune/ridge grids; preserve original budget, terrain height and walkable functions, entire route and all animals/audio unchanged"
}
原始失败图及report已下载，初始场景实际8帧、73350面/115mesh，WebGL2正常、无JS/HTTP错误，未进入漫游。仅修几何预算；中央地形.5米精确采样、原碰撞函数、50m长度、主要树冠、古树瘦马、雁阵与声景均保持，降低非行走外侧地表及远景、细枝及古道覆层采样，不降低65000门禁。新候选实际验收待定，保留失败证据，未部署。


## 预算修复实证与摇杆测试定位修正
{
  "candidate": "28bcbd9c62bd3f4455f542dab18a804e53b86c9c",
  "ci": 48743658867,
  "artifact": 16500231312,
  "sha256": "eff1638f5a8ee6a54959a804edd4876515f2d88c8344b7fbe8b0de53f3707f18",
  "triangles": 60642,
  "meshCount": 115,
  "probes": 17901,
  "walkable": 3193,
  "samples": 8,
  "reason": "first route target [0,2] was sampled at [0,1.9980014], final stop [0,1.7425376] exceeds unchanged .25m tolerance by .0074624m; no observed collision/GL/HTTP failure",
  "fix": "test input controller slows earlier, release/settle and correct if needed, preserves final <.25 and sample clearance gates; gameplay byte-identical"
}
实测60642面、115mesh、17901探针3193可走，8移动样本，初始音频PCM RMS .043527/峰值.164386；未触发雁阵，未完成长路。仅修测试减速与真实摇杆纠偏，原运行代码完全不变，不放宽终点误差、不重复原失败CI。未发布。


## LONG ROAD II · 古道西风
真人反馈后仅修马儿、篝火、雁阵、乌鸦声。新马用连续13环16侧原创曲面及圆润鬃尾四肢，全部马网格实际世界顶点算径向+0.12m，再加原主角保护半径；真实摇杆向马顶靠、实际蒙皮径向/保证净空采样。原长路范围不增加。单处可见篝火及透明烟片上升替代远屋烟；七雁从首帧在高空V阵无地面起飞；原古树两乌鸦保留，新增独立本地合成两声嘶哑鸦鸣，近距触发并限频，不宣称真实录音。减少动态固定雁阵/烟、无调用，原预算与通行/操作门禁保留，缓存只改精确请求字符串、归档目录不改。待CI、截图及真人听感，未部署。海月独立发布，不修改main/Skill/其他境、不用Codex/付费API。


## 古道西风 FINAL 实证与唯一艺术修复
{
  "candidate": "b46871c83b48298f693e8c5d492653102c26dc80",
  "ci": 48757243764,
  "evidence": 16508002979,
  "evidenceSha256": "5f011cc681b0c16bb8f2163e38b715476cc498cc82854927b231bb797799a052",
  "preview": 16507807164,
  "previewSha256": "55e251251690fba10ff0beb1fe3046d8f4b846799215beb8e64d659a85bed5cf",
  "triangles": 64778,
  "meshes": 128,
  "probes": 17901,
  "walkable": 3176,
  "samples": 124,
  "horseEdgeSamples": 22,
  "minimumGuaranteedGap": 0.27095746372391805,
  "horseVertices": 2927,
  "horseMeshRadius": 1.3876273984542098,
  "gooseAltitudeMin": 6.209521437873744,
  "crowCalls": 1,
  "crowRms": 0.048332536266630526,
  "crowPeak": 0.22258568818469646,
  "confirmed": "Actual pony silhouette rounder, campfire visible; smoke indistinct in normal views. Only smoke texture opacity and compositing changed, no geometry or motion change. Focused real player view and static A/B/A diagnostic capture, reuse original successful full CI."
}
17截图逐一SHA并目视，实际124移动样本、接触误差1.39e-17、最小代理余量.279488，终点-41.968857，双指1.96854、16锁、20共享文件逐字节相同、释放通过。马儿形体明显改善、22次实际顶靠与蒙皮净空通过；雁阵从首帧高空、鸦鸣1次且PCM有效。篝火清晰，余烟在正常截图不足以辨认，仅换显式opacityTexture及alpha blend，12片原几何/动画/安全/声音保持。新增独立烟雾专项，固定诊断A/B/A和实际玩家漫游到篝火，原成功整套CI不重复。CJK字体、真人手机及音色仍待验。暂不部署、不修改main/Skill/其他境，不使用Codex/付费API。


## 烟雾专项实际像素否决
{
  "candidate": "e24917127c87468871bd284f9c0d4b409d3d1304",
  "ci": 48758083839,
  "artifact": 16506813157,
  "sha256": "f8bdc94ad5b454a46ad11dd226d7ee0a3ace866656b0e695b97d640e5a7653bb",
  "result": "CI success but actual A/B/A identical pixels; six screenshot hashes verified; visible fire, no visible smoke; normal player views and diagnostic views inspected",
  "repair": "replace only smoke texture planes with twelve 12-sector vertex-alpha fans, unique untextured material per fan, retain positions/animation and original camera; +120 triangles expected 64898; add mandatory A!=B and A==restored image hash assertions, independently inspect visual difference",
  "limits": "not published; no other game change"
}
6图哈希一致于报告，实际正常位置z-31.935，88移动样本，64778面。固定A/B/A原始PNG SHA均为144eabf9861d0220f5730ff48242ed8ff1da32cd3e093ce6c0d6855245d46791，逐像素差异0；不能视为艺术通过。仅替换烟雾绘制为12个带顶点alpha的柔边扇形，每片12面，不依赖动态贴图clone；预估64898面，原65000门禁不变，实际待验。新增像素可见及恢复硬断言，原成功长路CI不重跑。未发布、不改其他境/main/Skill。


## LONG ROAD IV · 古道有情
真人两项返修与新增五项已授权。保留篝火、七雁、50m纵向路及原操作；鸟鸣反馈后仅替换鸦鸣。实际取得并复制Quaternius CC0成熟GLB，固定镜像提交e47a86c，Git blob c93b5980逐字节同源，GLB 682356字节/2182面/13clips/1skin/无外链，原生Eating与Idle_2。三马实际导入和蒙皮25帧包围范围待验；不再几何拼接。鸦鸣用公有领域Oona Räisänen灰鸦原录音，容器直接下载失败，CI以来源SHA1+长度校验后本地解码；未持久化前禁止发布。既有亭迁到z-13.9并增加短入口及局部坐姿；流水高光连续移动；树冠/枝干/根/亭预合并实际AABB与相机目标、镜头双段扫掠；原50m长度不增加；为三马预算减少枫冠边缘装饰扇片5→2。保留原预算、手机操作、原篝火/雁动画。实际效果、音色、穿模与真机尚未通过；独立候选，不修改main/Skill/其他境，无Codex/付费API。


## 古道有情首轮失败精准修复
86949e732abed4e4052e74dd880dac09ad295bd0 / CI48769673612：真实鸦鸣下载与41517字节、SHA1 00b9e66823f733aae67918f4c4dd3cfe6c1d4a41通过，实测SHA256 16026c1a65e185bdee21c95f341c306d3687ebf2d4660e7ff2fcaa2538396098；马GLB SHA256 fbddb2c97179eca896ec69c985cd9cc74540484510776c400df64e088e9f2414。失败artifact16514716243 SHA256 a761820a71263123f4d2d64d2e3dfc5ec4cbaefb22f687cdb24932d68cc4093f已实际下载；无成功画面，ReferenceError: Cannot access 'location' before initialization。只修局部同名location遮蔽为window.location.href；增加原录音SHA256硬校验并随失败证据保留公开音频字节，方便后续持久入库。其余游戏源码、断言及预算不变，不重复成功CI，不改main/Skill，不部署。


## 古道有情视觉复验与精准修复
{
  "candidate": "ce2b9315f7c339d7d0f7bec6be2a81e365aa6717",
  "ci": 48771826140,
  "artifact": 16516062883,
  "sha256": "5f69511904872b8cac1dfc22a64b68cf948fe2792bcc46d10a05a27b589a77d6",
  "preview": 16515393456,
  "previewSha256": "6e42b99adea3227ecc91627b5122c27864913845ebe1966ec25c8b5b04a07b7e",
  "triangles": 62506,
  "meshCount": 176,
  "samples": 351,
  "probes": 17901,
  "walkable": 3243,
  "travel": 47.92549373382288,
  "visualFailure": "21 actual screenshots verified: horse rendered like crossed rods, source normalized radius .35-.38 invalid; seated shot almost all player head despite robe/seat numerical contact. No publishing.",
  "repair": "evaluate exact GLTF skin from original source joints, weights, inverse bind and animation, independently confirmed first-pose source extent [1.41143467,4.82394746,5.67611276], bake 25 frames per clip and update vertex interpolation 12Hz; validate true dimensions and new proxy. Fixed seated west-side camera, actual clearance >2.5m. Persist exact verified crow bytes, no repeat external download. Other effects unchanged.",
  "limitations": "not a native live skeleton at runtime; baked original animation, interpolation quality and performance pending; camera conservative bounds, actual screenshots pending"
}
鸦鸣原录音41517字节，SHA1/SHA256及Git blob 308520b15648dcf4430ffd1f00b4ee7cdeb7aba4 实际独立复算、从公开CI字节恢复并持久化，取消外部下载。原CI 21图均哈希一致，真实画面否决马儿畸形及坐姿镜头，原351移动、45顶靠、流水变化、录音解码调用、资源释放证据保留但新碰撞需重新验。独立CPU计算原GLB首姿三维尺寸与正常马身一致，直接导入异常原因范围为父级缩放/蒙皮变换；只换马源动画蒙皮适配及坐姿镜头，维持原50m、65000/200预算、篝火、雁阵、流水、真实鸦鸣与操作。未发布，未修改main/Skill，不用Codex/付费API。


## 古道有情 FINAL · 实景独立复算与定向诊断
bd4a6456e39a7441cf6fdabaa25f2d13e42618ed / CI48773671656成功，证据16516009669 SHA256 7da395dbc10008e983e81ea25670474ab79fd2845508057bcf4a838ecd182a0f，preview16515979739 SHA256 24f7d958ac03809ae24405bea4750a3544ac4cbd0b9003ef5d9ce4778a94a526。独立复算21图、62506面/173mesh、17901探针3220可走、191移动样本、47.94147m、45顶靠采样（最小径向保证净空.3942967m，三马最后代理距离余量分别.000015/.124811/.651477，后两并未严格顶到边缘）、75帧姿态记录、9相机采样最小3.675m、坐姿镜头3.733m/袍底差约1e-8、28流动高光、双指2.0066、释放1/1。鸦鸣原始文件41517字节、SHA256/20共享文件字节一致；已解码并播放，原PCM peak 1.164但输出增益较低，真人听感未验。实际常规截图可见坐姿、篝火、雁阵、水面及马儿影子，未见可确认马本体；不将绿灯判为艺术通过。当前原因未知，可能在原视角之外或渲染/包围盒，不能凭影子宣称模型正常。容器浏览器localhost被环境策略阻止，使用独立CI三马定向固定镜头、移除马影子干扰、原材质A/B/A、强制active及不受光不透明材质诊断，保留原运行字节不变；不重复成功完整路线CI，未部署、不改main/Skill/其他境。仅当真实本体可见且多角度与原游戏镜头成立才发布。


## 定向诊断脚本修复
1a8c2bd7c3dcb517f3b85d38a5418da8a32da146 / CI48820611249 failure，实际下载证据16542795713，SHA256 f2f661b0d608c3848290e71aad8e32c1fd0eac7f78a05f65fa894bd1e2f96c13。报告无游戏JS错误，第一张截图前测试脚本误用Python Playwright wait_for_timeout，诊断截图0、views0。仅将6处修为Node waitForTimeout，全部原诊断断言保持，游戏运行文件字节不变。不重跑成功完整路线CI，不部署、不改Skill/main。


## 三马定向诊断通过，正常动态镜头补证
5ea3bf11cb36324ea8cf835b8340b08d95f656b3 / CI48825648616 success，证据16544866947 SHA256 3b423d5b7c3377bfcb6f01051f5af7f6d2c517140dd2d60fd134405cfcc9c77f，15张全部原始哈希复算、逐像素对比及目视：bay/rest/graze原材质无影子 A-B 差62047/33819/45864像素，A-restored差0/0/0；强制active差与原材质相同，24个mesh均正常active，不透明材质差62037/33803/45854。实际正常马身轮廓成立，偏自然低模非圆萌，实际动态变化9516坐标分量。62506面173mesh。定向图使用减少动态模式；此前普通动态玩家镜头仅见影子，未证实原因，仍需正常动态原玩家摇杆与旋转镜头下三马本体真实可见，不能用定向静态替代。只增独立普通动态镜头补证，运行文件零改变，不重复已成功整套CI或定向CI，不额外开发、不改main/Skill、无Codex/付费API。未发布。


## 普通动态马儿消失根因与最小修复
{
  "base": "36e6f4a86439e4ef6aaf86528fcc7064a0a602c7",
  "ci": 48827136037,
  "evidence": 16544644067,
  "sha256": "bf7b099e8f4451897ee9d58cd22a1eed8739406a4fa2d5699f9f1352590393cd",
  "observed": "normal dynamic player camera, first horse 9810 changed coordinates, no active horse mesh, minimumWorld/maximumWorld near origin while actual horse root (3.85,-20.7); four actual shots verified; no JS errors, 71 valid movement samples",
  "repair": "per primitive precompute local AABB union of all 25 original animation poses plus 5mm numerical pad; transform into world at creation; update vertex data without recreating extents and update world bounding info; no always-active bypass; actual world vertex containment at two live poses, real player view for three horses, archive raw coordinate arrays",
  "status": "pending actual render verification; retain earlier successful geometry/collision/seat/audio/river and fixed-camera proof; no other runtime changes"
}
CI48827136037实际失败，4图逐一SHA校验并目视仅马影，第一匹马正常玩家镜头active=[]、9810顶点坐标分量变化、world bounds误在局部原点，实际马根节点远离原点；71移动样本无错误，62506面。只修动画顶点写入重置包围盒：预计算全部25帧局部包围并保持世界变换，不关闭剔除、不换模型/动画/材质/碰撞/相机。复跑失败普通动态专项并添加真实顶点包围断言和前后原始坐标，生成精确发布候选包；保留全部成功证据，不重复已成功CI，不改main/Skill及其他境。未发布。


## LONG ROAD V · 悠然自得
{
  "baseline": "201e3093c9fbb8c99d7f754f47217a85426d9464",
  "publisher": "abb78d2d67468c3ad1c03aca39d12fa9029e0c0b",
  "freeze": "freeze/autumn-living-road-iv-final",
  "humanAccepted": [
    "three horse silhouettes",
    "horse collision",
    "tree and camera collision",
    "actual crow recording",
    "mobile controls"
  ],
  "feedback": [
    "seated pose differs from peach swing",
    "horse eats without visible grass",
    "player suddenly enlarges entering or leaving pavilion",
    "water lacks flow",
    "campfire/geese/sunset composition needs refinement"
  ],
  "tracks": {
    "seat": {
      "reuse": "peach/swing.js blob 04af7115fd49dd551e9a5c6d2980498f13eb25ac, exact unique robe morph and 3-ring capped legs, named bones and reversible ease transfer adapted to stationary seat; peach/world.js blob f518dc2dd48a73ce98c071e1e2a2cf0b066f15a0 uses orthographic projection, not copied directly into perspective autumn; use local safe orbit/FOV compensation",
      "gates": "actual transfer phases, seated robe and shoes floor contact, normal orbit, restore walking buffers and position, no camera obstruction"
    },
    "grass": {
      "reuse": "original 25 source Eating frames Muzzle material low vertices; exact locked horse GLB and collision envelope preserved; sparse three batched grass colors and differing phase offsets",
      "gates": "actual low muzzle source tips and active mesh near grass contact in two live views"
    },
    "water": {
      "reuse": "game.js blob 836ad25d4ee8cad32931d4c1c08177f7a257bfa2 createIslandAudio water synth 8s/22050 and .22s crossfade, source-distance stereo attenuation; new continuous tiled current texture and moving tapered streaks on original channel",
      "gates": "real water texture offset, actual PCM output, reduced motion, separate mute, no map growth"
    },
    "composition": {
      "decision": "shift seven geese left/up away from round sunset; soften upper smoke opacity only; fire and original bird audio/flight count unchanged",
      "gates": "normal route and high V alignment, actual screenshot art review"
    }
  },
  "limits": "No real phone or visual acceptance yet. Conservative camera compensation not proof of all collision angles; water is stylized animated surface, not fluid solver. No horse geometry or crow file change. Original 65000/200 budget and 50m route. Tests pending."
}
正式冻结abb78d2/真人五项通过。四专项依赖驱动：坐姿精确复用桃源袍形/腿环/三段过渡，固定亭凳适配脚底接触，局部透视补偿而不改公共相机；三马原材质/网格/包围/碰撞不变，按源Muzzle真实低姿布置草尖并错峰；流水复用原水声循环与距离衰减，连续纹理和原河道；雁阵移开夕阳与烟上端柔化。新增流水声独立开关，原鸦鸣音量及资源不变。综合改变相机/坐姿/流水/动画时序需新候选回归，复用旧成功证据不重复旧CI。65000/200及50m门禁保持，其他境/main/Skill不改，无Codex/付费API。未发布。


## 悠然自得 FINAL 首轮实景及测试路径修正
24533615f21a6742c8c1675974e49397994666fd / CI48833264815 failure，已下载证据16549191824 SHA256 03730e5b4a531b965c16c6e5872d40f0f0b8e94819e3b29af09b2ec6f3bf78d4，7张记录截图逐一哈希一致并目视另1失败截图。63076面/176mesh，实际坐姿自然弯腿，袍底凳面间隙.00099999734m，双鞋地面.00400000372m；8组上座采样全部透视scaleProxy约.501252768且相机无阻挡，坐姿/旋转相机距离约5.6005/5.5994m。比例为相机投影尺度代理非人物实际屏幕像素；后续起身、草接触、流水、长路等未验。明确失败为脚本在静心HUD隐藏期间点击#viewReset超时，游戏errors=[]。仅测试路径改为从旋转坐姿直接点击可见起身按钮，离开亭后才复位，附加进出亭相机记录与逆向过渡采样；所有原断言保留，运行源码和缓存字节不变。复跑失败专项，不重复已成功CI，不额外开发、不修改main/Skill/其他境，无Codex/付费API。未发布。


## 悠然自得 FINAL 综合实证与边界唯一返修
{
  "candidate": "689675e32a9e32134089487793e1d2eb60cd7074",
  "ci": 48834221659,
  "artifact": 16550896125,
  "sha256": "5466ecc816dce318ccb8b0bb19f435db04c4445122d80bb0e3fad68ba580026d",
  "preview": 16550755750,
  "previewSha256": "94faf778e24accd2be054577971e6040d89d6d6891e16f6094c814c2e7adf7bf",
  "screenshots": 26,
  "triangles": 63076,
  "meshes": 176,
  "probes": 17901,
  "walkable": 3220,
  "movementSamples": 333,
  "travel": 47.93210987170218,
  "seatRobeGap": 0.00099999734,
  "shoeGap": 0.00400000372,
  "seatTransfer": 20,
  "grassLiveGaps": [
    0.056261010811270475,
    0.008132631387619053
  ],
  "horseGap": 0.41605806889076913,
  "water": {
    "rms": 0.15576282369862993,
    "peak": 0.5836040377616882,
    "signal": 0.014018216835326301,
    "offsets": [
      -0.4012879999999406,
      -0.5882659999999333
    ]
  },
  "visualReview": "26 actual images: horses visible, grass and seated pose apparent; water subtle but flowing texture visible in full resolution, campfire smoke and geese preserved; software WebGL only",
  "confirmedFailure": "walk exit x .954 to .636 to .411 scaleProxy .5012528 -> .5629192 -> .48559, +12.3% then -13.7% across local camera hard boundary, although composite CI passed",
  "repair": "continuous spatial weight, retain local compensation until scale converges to normal, rate limit log projected scale at .24/s, retain existing collision sweeps; independent camera-only actual per-render projection and walk/seat/exit gate; no replay successful full CI"
}
CI48834221659成功；独立解包SHA、26图目视、63076面176mesh、333移动样本误差1.39e-17，最小代理余量.0923m，17901探针3220可走，47.932m；上座9、离座11组投影尺度.501252768，袍底1mm、鞋4mm、原顶点恢复；两马嘴草实际采样5.63cm/.81cm，45顶靠最低.416m；水纹offset及真实PCM/Analyser有效，七雁最低6.84m，释放1/1。原综合CI通过但退出亭边界存在约+12.3%/-13.7%尺度跳跃，按真人反馈否决直接发布。只改局部相机权重与尺度连续退出，不改变碰撞、坐姿、马、草、水、篝火、雁、鸦鸣或其他境。独立局部实际帧投影硬门禁，复用综合成功产物，不重复成功CI。尚待实测，未发布，不改main/Skill，不用Codex/付费API。


## 悠然自得 · 镜头光学深度专项
{
  "candidate": "5dd43884aac444fd3a0d8419df5e14f715c0769c",
  "ci": 48835393363,
  "artifact": 16550417830,
  "sha256": "3189a232d6f7729399fc50a1045a1421345625f5fc32fd321e2ccf31ca8d96f4",
  "screenshots": 6,
  "frames": 379,
  "pairs": 375,
  "maxProjection": 0.5718263319870716,
  "maxProxy": 0.5718257503572228,
  "observed": "frame 434: eye smoothing moved actual optical depth 2.585812 to 1.390034, FOV capped at 1.48, reference 82.957329 to 130.394514 px. Frames 435/436 recover with -27.8%/-11.9%. Other pairs max 1.6113%. No JS errors; seat robe +1mm, shoe +4mm, pose restored.",
  "repair": "local guard checks true player optical depth before accepting interpolated camera, keeps existing collision sweeps and 1.48 rad lens cap, chooses safe prior/desired viewpoint or nearest feasible radial orbit when required. Preserve continuous scale blend. Extend actual exit route beyond spatial weight to z=-17.55 and require normal lens restored; same <4% proxy/<6% matrix projection hard gate.",
  "status": "pending real camera-only regression; no full successful CI repeat"
}
实际下载失败产物并复算379帧/375对，6图哈希及目视；确认相机插值穿过过近的有效光学深度，而非单纯边界权重；不增FOV上限、不绕过碰撞，先守真实投影深度再选安全机位。补足离开权重区实际路线及复位断言，原4%/6%门禁不变，旧综合成功证据复用。保全所有已验动作、资产、音频、地图；未发布，不改main/Skill、无Codex/付费API。
