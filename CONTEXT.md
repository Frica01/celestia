# CELESTIA · WORLD IV REBIRTH I · 柳巷入画
用户明确否决江南画幅单调与原视角，要求推倒重来。旧GENESIS四轮全部保留，freeze/jiangnan-genesis-rejected=56e9068830a9473204005ed36bfbfb54a536689c，CI48725947989成功、artifact16491184446 SHA256 e6e7eb9c0ba0e27f239ed2ee97d093cbd167fce64ee30774b4b1106540e2407b，11图哈希复算、38移动样本、54994环境三角，旧图目视：沙盘式平直街道、单排建筑、主体小；技术通过而艺术否决，不上线、不重复成功CI。旧完整CONTEXT固定Git对象可恢复。
三境冻结及原线上不变 c2bdeb977aa8767db1b1dcd18598d7bcab9235e6；风雪实验冻结5e084a446569998cdecfd6200536ba7543efe3a2；不改main、Skill、不使用Codex或付费API。原Babylon 9.38.1、主角GLB与rig、移动外壳、旧输入/存档隔离复用，不改三境。新独立分支experiment/world-iv-jiangnan-rebirth-i。
新境：重新构图为沿河低透视第三人称，原桥中心接续弯曲河道，双岸错落白墙黛瓦、阶梯马头墙、南岸骑楼、垂柳曲面叶帘与纵深山雾。保留原桥面公式、乌篷船、雨线112、5水纹、三天色、减少动态、静心；沿弯曲水岸和建筑边界重建可行走代理，原纵向17.3米不扩大、横向相对河道收窄，远景不可进入；低机位碰撞体避免眼睛落入房屋，保留自由镜头/轮盘和双指。原创环境源码与锁定成熟基础复用；无外部资产。几何上限65000/200 mesh不放宽。CI需真实入口—水巷—桥—北岸，日暮夜、近景、手势、低动态/竖屏/释放/旧档；艺术由实际截图与用户体验裁定，未验不发布。新源与旧源不同构图，不声称单因素A/B。用户未授权开启后续生灵阶段。

REBIRTH首次CI48726803972/job149786178801失败于node --check：河道center(x)与原双指center()命名冲突。范围diff前置通过，未启动浏览器、无新实景产物。仅将双指中心函数改名touchCenter，保留所有原交互及新场景、门禁不变。

## REBIRTH I 实证与整体美术取舍
c6c6177691fb483ed03760e576f3912293a194a0/CI48726928663/artifact16491974003 SHA256 288bcf5c517f48ad45baf054de910ce8fe783bdbaa65d4918548fb0d082c5456：11张真实图哈希逐一通过，51770环境三角/64场景网格，3969探针按实际弯曲河与11房代理独立复算一致（1484可走），40实际移动样本接触公式误差0，桥顶.8537850755，32触控事件/2.02156倍，减少动态雨禁用船静止、模拟竖屏、释放各1，零JS/HTTP/GL。实际预览包16491454814 SHA256 a01c9fbd3943b74f2c648e0ef22278933d15e4fc3cd457250c81a68994e131d6/16资源锁独立校验。真实画面已有水巷纵深、低透视成立，仍明显空旷侧景、屋顶横向越过马头墙及近景墙面阴影网纹，艺术暂不放行。仅修上述：不可进入院落背景（相对河q超过5.5，原可玩区与建筑阻挡原样，额外房屋仅位于其外）、连续马头墙/瓦顶连接、墙面不接收自阴影但保留投影及地面接收，原相机、桥、河、船、雨、互动、预算不改。缓存版本更新；原成功CI不重跑，新精确候选必要专项，待真实截图确认。中文字体及实体GPU/真机仍未验。三境与main、Skill不改，不使用Codex/付费API。

## 真人反馈 · 雨巷人烟
用户整体通过、手机操作流畅度通过，其余细节需调整，明确授权微调。现行线上dd5354affdc638698d0a1d89efb49d4cd5122231/CI48731736209成功/52公网响应与42旧文件保全；保留其回退，原三境及冻结实验不变。新独立分支experiment/world-iv-jiangnan-human-life-i基于实际江南7ec83ea（不修改旧发布分支）。桥峰.86→.48m，56段余弦采样同实际桥面插值、雕花望柱青苔；真实主角绑定网格最大水平半径+.16m余量，对建筑底座/外立面/廊柱/柳树/路人/桥栏/曲水岸代理留净空，原可玩区域只收紧，镜头保原控制并加桥栏避让。四商铺茶肆布庄伞铺灯坊，绘制图标店招+中文（无CJK字体时可能缺字）、布帘竹帘与陈设；原乌篷船适度放大，船夫持篙+两游客、岸上油纸伞路人，低模自制非成熟完整骨骼；低动态冻结篙和游客。昼暮夜独立水色/灯光/雨雾。只削远山网格与非主体瓦棱细分以争取65000原预算，不降低门禁。未做石狮（以雕饰与旧石青苔取代，避免占桥头净空）、无新增复杂玩法或音源。新增专项完整原门禁及真实桥侧输入、实际蒙皮径向、桥面数值、资源上传路径一致性，10分钟超时；当前候选尚待真实截图和CI，不提前发布。原三境、main、Skill不改，不用Codex/付费API。

## 雨巷人烟首次失败精准修复
22fd999892e303f5a2b492658f502d8679e202ce/CI48734861833两个证据16496640299 (SHA256 0b62deac074563e808356fc24cfd0fa71055e3163b5e6ab24a60b1a51a010474) 与16496516097 (SHA256 033088c34358a0b155c4ddba9570d6ac52904490136c667c468b83ae9b84404f) 均确认初始场景WebGL2、64026环境三角/114网格、绑定径向.44、初姿实际蒙皮最大.446618、保护半径.60；原入口图与失败图目视新版桥/商铺可见，中文版CI缺字，余画面未验。真实摇杆堵在x5.27,z3.908，两侧代理净空约.60，首次目标4,3.42无法通过。保留安全半径与原预算，只把伞铺i9连同其廊柱与陈设整体退岸.85m；保留原11房旧脚印额外禁行，避免扩大原可玩区；沿曲岸加入两个中间摇杆目标，离线按两份失败原始代理独立计算原路线每段101点可通过（实际还待验）。补北岸主动顶墙及实际蒙皮证据，不移除原断言；原三境及线上版本不改，不重复原失败CI、不使用Codex/付费API。待真实新候选。

## 雨巷人烟修复候选实证与特写补验
f66360412689b29bde4ada9185a99865212a2328/CI48735801487/artifact16497215356 SHA256 c672d7ced50c3a2139ae6163525cf6da487f95f6fe5f72773f9175852969ac5f：成功，13图哈希一致并目视，64026三角/114网格、3969边界独立复算、可走802/原1484且无新增可走探针、47真实移动样本接触误差4.16e-17，桥坡最大.268715，桥栏与墙面代理净空.600771/.601780m，四姿态实际蒙皮最大.446618m/保护半径.60m，32触控/2.027436倍、低动态、竖屏、各一次释放，零JS/HTTP/GL；预览16497166926 SHA256 8fb6cfb286711b358f415b8ce52beb0507aca74e09ce1b59b7b69ceb51c8fe45，16锁、20共享发布文件逐字节一致。特写独立verify候选250192c22dfdaf8c1cb87c0dda553d5fd0c92822/CI48736658204/artifact16497240952 SHA256 47ff74d0d547a436cc234edbcdb1d42729de0fc1a2edc315f7565f821bea09db，七图哈希一致，实际运行时诊断相机而非正常玩家镜头。确认店招镜像、伞铺招牌被雨棚挡、灯坊招牌受柳树遮挡、游客被船篷遮住。只修店招面朝向/位置、船篷缩短、两名游客移至船尾双座；原通行、碰撞、桥、操控及其他艺术保持。无CJK CI字体，真实中文字待手机验。新精确候选只需必要新验证，不重复原成功CI。未发布，旧四境保留，未修改Skill/main，不使用Codex或付费API。

## 雨巷人烟 FINAL测试发布与双轨启动
f8d376e9395894dea5aeebd951e38679e2ce4cc1/CI48737078923/artifact16497376610及preview16497217111：13图哈希一致，64050三角/116mesh，3969探针、802可走、40移动样本，实际蒙皮径向.4466217377、保护半径.5999999976，墙/栏代理净空.60200173/.60040014，32触控/2.027436倍，16锁、释放成功。独立特写2222567e32405482a046b10e6feee7f01ab7d860/CI48738345776/artifact16497267815七图哈希一致，诊断相机而非正常镜头，店招方向和伞铺无遮挡修复有效，灯坊仍有局部柳枝遮挡，两个游客在短篷后双座但特定角度自然遮挡，CJK字体和真人手机待验。采用测试版本而非最终人工验收。保全旧三境42文件，旧江南发布冻结dd5354affdc638698d0a1d89efb49d4cd5122231；更新江南五文件，保留47包/52公网校验。双轨秋山、海月从同一dd5354affdc638698d0a1d89efb49d4cd5122231独立分支，原公共文件不变，串行发布。无Codex/付费API、不修改main/Skill，不重复成功CI。

## WORLD V GENESIS FINAL · 枫径寻秋测试发布
4ce1f4315787fe7abb75858e43f981cb95b9f3c4/CI48740120195 成功，真实artifact16498154960 SHA256 8b76e20bb08ea28ed0a1030ae68ba1dcfb73fdb186281e89d117a28686c6cb47、预览16499235233 SHA256 582167747eaf06916c36ca2187b3c486284dab3dfbc2cd8ca9f5fe6cf8bf2e9d；10图逐一核验并目视，59964面、58mesh、6561探针（964可走，较首轮无变化）、25移动样本，地面公式误差1.39e-17，代理净空最小余量1.31809，落叶响应.923877，双指2.02643，16锁/20共享文件逐字节相同，释放通过。艺术为简约卡通秋径与山亭，进入真人测试；非最终真机验收。保持原四境47发布文件和52 URL、追加5文件6URL；冻结df3392ce88f128bf314a7268a658d7433ba66e2f。海月独立开发并串行发布。未修改main、Skill，不使用Codex/付费API，不重复成功CI。

## WORLD VI GENESIS FINAL · 月华如水测试发布
d98173f076fcf885df875941167394d94866f460/CI48741163644；10张真实截图哈希通过，27632面/99mesh、6561探针1725可走且原掩码一致、50实际移动样本地面公式误差1.39e-17、最小代理余量1.41228、近岸.343/.522/.813、离岸0、双指1.952、16锁及20共享字节一致。实际月光改碎影但整体海岸仍简约，未实现物理反射或声景，试用非最终真人验收。保留五境52文件及58响应，追加5文件6响应，冻结994ac471b67c814786f81045b9c8f9211884d2ed。秋山用户追加长古道、枯藤老树昏鸦、瘦马、长河落日、雁阵声景，独立开发，未修改本次发布秋山文件。无Codex/付费API，不改main、Skill。

## WORLD V LONG ROAD I FINAL · 古道天涯试用更新
bd2e35b43d0b0588ce8422d96f459d1a464a6ba5/CI48744691367 真实成功；17截图哈希一致并目视，60642面/115mesh，17901探针3193可走，172移动样本、公式误差1.39e-17、最小代理余量1.35839，起点z6至-41.9223，7雁起飞3.4997s V阵，鸟声PCM RMS .043527/峰值.164386，AudioContext running/调用1，双指1.8717，资源释放、16锁及20共享文件一致。低模古树/马/河与路终有限，CI中文缺字，真机与音色待验。只更新秋山五文件，其余52文件与六境原包一致，64公网复算。海月独立living sea候选未发布，不合并main，不改Skill，不用Codex/付费API。

发布候选424a26b/CI48745575496在package步骤git show字面占位符${base}失败，未部署、无artifact；仅将该处替换为已冻结六境精确SHA f7e8d1292c5c2685f98ff61e8f4dfe7e6864bf75，原52文件保全断言及64公网检查均保留，运行字节完全不变。新发布候选待实际作业，不重跑已成功漫游CI。

## LIVING SEA I FINAL · 月下听潮试用更新
b991e80360548117056913924b8df377e47b39b7/CI48746425159成功，真实截图16张逐一哈希核验，39021面/147mesh，14985探针4856可走与前版掩码一致，190移动样本公式误差1.39e-17，最小代理余量.273269，三个长岸相机距离5.6，双指1.93129、离岸0、衣袍凳面约2.3e-8m及鞋底地面约.004m，跃鱼1.153m/水花声调用4，PCM/Analyser有效，16资源锁及20共享文件字节一致。月光仍风格化、CI中文缺字、音色真机待验。更新海月五文件，其他五境52文件保持89238c5443ca8f370d8844583995318cb3bcae8a，保留64公网响应门禁；冻结旧版，独立秋山修正轨不影响发布。不改main/Skill，不重复成功CI，不用Codex/付费API。

## 古道西风 FINAL 试用发布
99b2785d537576f82162a22518223016b4ed81ff/CI48759638522成功，artifact16511041291 SHA256 ad2eada2ced4045604f29a4b51069c64c8f29e632a30367c35c4159f7901aec9，6图独立哈希，A/B/A实际62806像素变化、最大通道差71、恢复0，正常玩家画面可见篝火余烟，烟上端偏深仍风格化。64898面/128mesh，17901探针3176可走与b46871c完整记录逐项一致，82移动样本，20共享文件字节保持。复用原b46871c/CI48757243764/artifact16508002979完整路线124移动/22马儿顶靠/最小径向保证净空.270957m/47.968857m/七雁及鸦鸣证据，不重复成功CI。只更新秋山五文件，其他52文件保全于6d16c1760417aa24b2d18dec872bb042a2ded7bd，64公网验证，真人手机及音色待验。未改main/Skill，无Codex及付费API。

## LONG ROAD IV FINAL · 古道有情测试发布
201e3093c9fbb8c99d7f754f47217a85426d9464/CI48828077491成功，10图逐一SHA256及目视；原始数组独立复算三马9863/12064/10141个坐标分量变化，24网格正常视锥激活，前后48份包围记录内所有实际顶点包含，无强制active，3个正常相机5.6m，96移动样本，62506面/173mesh。复用bd4a645/CI48773671656的21图/191移动/17901探针/47.94147m/凉亭/流水/鸦鸣及5ea3bf1/CI48825648616的15图A/B/A；不重复成功CI。实际候选包SHA256、16共享锁、20共享文件与七个源blob一致。新增秋山horse.glb、crow.ogg、asset-sources.json；总60文件，67公网响应，其他五境52文件逐字节保全54db8de5d96d79ee65b7f74d657a35fd77657716。马偏自然低模暮色较暗，真人设备与审美待验，有限古道。未改main/Skill、未用Codex/付费API。

## LONG ROAD V FINAL · 悠然自得测试发布
6b4d1cd5e8fafc1c1ae8bb022fc1dd9275548e22/CI48836392856成功，实际证据16551708255/preview16550802637 SHA256分别861c429d608e954ea28a7cb7f3070dcd0f5a96559e53a95ca00ea8447f10f777 /52c9167796dba0e92edaa17f173e66a475716a0892b80cb7d4256bf403787281。7图逐一SHA及目视，406帧、372有效相邻对复算投影最大变化2.4290346%、尺度2.4290318%、最小光学深度3.151073m、最大FOV1.128832rad、0阻挡，离开亭恢复5.6m/.86rad、补偿关闭；备用径向机位未触发，不能覆盖全部极端角度。复用689675e/CI48834221659的26图、333移动、63076面176mesh、47.932m、座面1mm/鞋4mm、原袍摆恢复、两马嘴草5.626cm/.813cm、流水PCM及七雁篝火证据；两实际预览包除秋山源码/合同/CONTEXT外字节一致，20共享文件及16资源锁保持。只更新秋山4源文件及release，60包文件、67公网响应、其他五境52文件以abb78d2d67468c3ad1c03aca39d12fa9029e0c0b为基线逐字节保全。原马及鸦鸣资产无变化，保全冻结freeze/autumn-living-road-iv-final。真人最终体验待验，不改main/Skill、不重复成功CI、不使用Codex或付费API。


## PAVILION REBIRTH · 随心而坐
{
  "base": "5a23e77245296d4e976a31d3469324b7486734e6",
  "freeze": "freeze/autumn-leisure-v-final",
  "humanPassed": [
    "grazing",
    "water visuals",
    "water sound",
    "campfire/geese/sunset",
    "mobile controls"
  ],
  "humanFailed": [
    "seat pose",
    "transfer",
    "camera autorotation and lost input"
  ],
  "decisions": "same orbit bearing and zoom in all local modes, no alternative heading inside pavilion; separate only roof and post render groups, fade intersecting shell while all eye endpoint and player blockers retained; no tree/horse collider changes. Reuse peach robe and leg shape, improve hands/torso; turn then ease back to seat, no additional lift, transitional shoe height floor correction. Explicit reset available seated. CDP real browser touch not physical device.",
  "gates": "actual bearing follows two-way touch incl seated full turn, stationary no auto rotation, pinch and pan, transfer preserves target angle/zoom and final contact, projection continuity, no camera blocked, fade restored, 65000 triangles/200 meshes, reuse all prior accepted functional evidence; actual visual review required",
  "status": "pending"
}
真人通过马草、水面、水声、篝火七雁夕阳及手机操作；凉亭姿态、进出、自动旋转/旋转失效不通过。正式冻结5a23e77。仅秋山亭体渲染分组、局部镜头和转身落座，保留碰撞实体及原资源。实际触控通过CDP而非真机，尚未验收，不发布；不改其他五境/main/Skill，不用Codex/付费API。


## 随心而坐 FINAL · 径向缩短返修
{
  "baseline": "027298f007916b62dcbda2d9cab7c7d171320dde",
  "ci": 48844378661,
  "evidence": 16555945354,
  "sha256": "97add8f46757f052674d89028501316e2ff02759595ee54559246b594e3f928a",
  "observed": {
    "screenshots": 21,
    "frames": 1121,
    "pairs": 934,
    "maxProjectionDelta": 0.9492816263046144,
    "turns": 14,
    "fullOrbitRadians": 6.27186898060668,
    "still": 4,
    "blocked": 0,
    "zoom": 1.6943829794728869,
    "triangles": 63076,
    "meshes": 180,
    "seatRobeGap": 0.0009999973424147,
    "shoeGap": 0.004000003720111722
  },
  "failure": "same-bearing camera shortened to 1.725m, actual optical depth .553m at 1.48rad cap, visible enlarged back of head; local maple boxes cut the ray, including after orbit settling. Separate pan-induced scale fluctuation.",
  "repair": "Only nearby right-side maple visual groups separately fade while view ray crosses them, preserve all original camera endpoint AABBs and walking blockers, hard ray terrain/horse/nonlocal-tree sweeps. Same-bearing radial extension when nominal eye in local blocker, no alternate heading. Local reference depth independent of pan/follow lag; existing <6% projection gate retained, add actual endpoint box and hard ray gates. No tree geometry/material base or pose changes.",
  "status": "pending"
}
实际21图、1121帧934对、14次真实触控双向旋转、近360度、4静止、1.694倍缩放及平移、淡化恢复、落座起身/鞋4mm袍1mm均有效，0相机阻挡/0JS错误。唯一硬失败为局部径向缩短，最大投影+94.93%，实际后脑特写。局部邻近枫树渲染组淡化及同方向安全外移，原实体及非局部射线保全，不增加视野角上限，不自动选角，不改坐姿/草/水/声/地图。补足硬射线与原盒端点检测，沿用原6%投影门禁。未发布，不改main/Skill，无Codex/付费API。


## 随心而坐 FINAL · 光学区间返修
{
  "baseline": "03f24c8e59f8504235ff49dcc02ff82631a1bd4f",
  "ci": 48845465440,
  "artifact": 16555247377,
  "sha256": "bd1659a329bde615ad6333a7915f69ff2302bb1ed4e3ef54d4a4afe74ea4de6d",
  "screenshots": 21,
  "frames": 1027,
  "localFrames": 1024,
  "pairs": 845,
  "maxProjection": 0.37114553187962995,
  "triangles": 63076,
  "meshes": 195,
  "fullOrbitDegrees": 359.35009292957324,
  "turns": 14,
  "still": 4,
  "hardRayFailures": 0,
  "eyeBoxHits": 0,
  "minimumDepth": 0.5627207328924229,
  "observed": "At frame317 radial8m->2.75m, depth6.828->1.578m, lens hits1.48, projection83.77->114.86px. 29 local frames at lens cap. Actual foreground tinted canopy too prominent.",
  "repair": "Search safe radial interval satisfying fixed optical scale and lens limits, keep bearing and pitch. If impossible, limited parallel framing translation, test anchor to target hard ray and eye endpoint + hard ray. No additional geometry. Reduce already faded nearby canopy opacity to .065. Keep <6% actual projection gate and add feasibility and actual pitch constraints. User not asked to accept changed framing; fallback requires actual visual review.",
  "status": "pending"
}
下载实际21图哈希及目视、1027帧845对，14次旋转、359.35°、4静止、195mesh63076面、0硬射线/端点异常。失败为径向8m->2.75m时镜头达到1.48上限，投影+37.11%，29帧饱和。仅局部光学可行距离搜索，保留方向/俯仰及实体碰撞，必要时小幅平行取景移位而非转向，保留原6%门禁并添加光学可行及俯仰硬门禁；减弱已淡化近树的红色遮挡，不改变几何。坐姿/马草/水声/其他五境不改，未发布。

## 秋山凉亭通行 HOTFIX · 步入清风
真人反馈无法进入，基于已验候选 05798cf164569b102cb823d049869165409904e2（固定测试发布4374cf7ca3793c467b5359498be6a79739fe676d）。源中入口柱中心距1.60m，按.60m玩家+.10m柱代理，中心净带约.20m；旧自动测试精确正中、固定鼠标摇杆，真人失败未复现。只放宽柱中心距2.16m、石台宽2.36m与可见铺面2.24m，高度域匹配石台，原走路边界、半径、座椅、相机算法及其余景物保持；同原专项增加两侧±.30m偏心、固定及跟手真实CDP触控进出，原断言保留。更新缓存请求版本。实际浏览器、画面和手机待验，不提前发布、不改main/Skill、不使用Codex/付费API。

## 随心而游 FINAL · 双轨最小合流
凉亭候选6bbfe364528541c565291b012b824bac838e2b60/CI48851116581/证据16558006789/包16558676399已独立复算23图、1527帧、最大投影差0.082495%、零相机硬射线/端点异常、固定与跟手偏心进出、坐姿及63076面195网格。轮盘候选e30846dba655e89e33badbe2318e2d5570b9f83f/CI48852440060成功，证据16559297291 SHA256 726437b3d5dbc1c38ccfd48af230a8851734b32352ca1105d838f1b8b8b9cd88，包16558878855 SHA256 1e975947c623f1ce07e5ad24bfb99d34590320714704235b16d8ac027e0493c1；实际8图一致，三种逻辑视口844×390、844×1827、1827×844（90°），区外观景6次零误移动，双指平移各约.205732m，跨区拖动满量程及取消释放均通过。两包仅world/boot/index/art-contract字节不同，最小合流以A为基线仅加入B触发函数与pointerdown条件，统一缓存版本；不修改其它运行资源。保留原测试及证据，新增两组并行联合专项：全程实际跟手触控走路（含固定偏心对照）+亭内区外观景/坐下起身/镜头连续性；三布局触控在合流树上检查。CI成功且实际产物独立复核后按既有授权固定测试发布，67公网一致性；不改main/Skill、不用Codex/付费API。实体手机待真人。
