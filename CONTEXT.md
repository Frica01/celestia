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


## PAVILION REBIRTH FINAL · 随心而坐测试发布
{
  "world": "autumn",
  "stage": "PAVILION REBIRTH FINAL · 随心而坐",
  "candidate": "05798cf164569b102cb823d049869165409904e2",
  "verified_ci": 48848199995,
  "preview_artifact": 16556994190,
  "preview_zip_sha256": "c4088069cfabc38f8dd9eac51a7180654a9dae0a0691ca345358be3a6ec39d9e",
  "evidence": {
    "artifact": 16556949485,
    "zip_sha256": "0e07b7968603a0788829221fda8e604565b44c02cf518638925f8c250a3c0f04",
    "screenshots": 21,
    "frames": 1122,
    "local_frames": 1117,
    "valid_pairs": 938,
    "max_projection_delta": 0.0011839606319422602,
    "minimum_depth": 2.2712320717047336,
    "max_fov": 1.4318563196591287,
    "feasible_frames": 1117,
    "blocked": 0,
    "hard_ray_failures": 0,
    "eye_box_hits": 0,
    "max_actual_bearing_error": 4.440892098500626e-16,
    "max_pitch_error": 1.1102230246251565e-16,
    "turns": 14,
    "max_turn_response_error": 0.000029085156453612093,
    "orbit_degrees": 359.35118728525026,
    "still": 4,
    "zoom_ratio": 1.6943957936837595,
    "pan_distance": 0.2146927864458275,
    "seat_robe_gap": 0.0009999973424147,
    "shoe_gap": 0.004000003720111722,
    "transfer_samples": [
      6,
      6
    ],
    "rest_exact": true,
    "shift_frames": 28,
    "max_shift": 0.5,
    "max_target_step": 0.9809663723994074
  },
  "reused_full": {
    "candidate": "689675e32a9e32134089487793e1d2eb60cd7074",
    "ci": 48834221659,
    "artifact": 16550896125,
    "sha256": "5466ecc816dce318ccb8b0bb19f435db04c4445122d80bb0e3fad68ba580026d",
    "preview_artifact": 16550755750,
    "preview_sha256": "94faf778e24accd2be054577971e6040d89d6d6891e16f6094c814c2e7adf7bf",
    "screenshots": 26,
    "movement_samples": 333,
    "travel": 47.93210987170218,
    "triangles": 63076,
    "meshes": 176,
    "seat_robe_gap": 0.00099999734,
    "shoe_floor_gap": 0.00400000372,
    "grass_mouth_gaps": [
      0.056261010811270475,
      0.008132631387619053
    ],
    "water_rms": 0.15576282369862993,
    "water_peak": 0.5836040377616882,
    "water_signal": 0.014018216835326301
  },
  "reused_previous_pavilion": {
    "artifact": 16551708255,
    "zip_sha256": "861c429d608e954ea28a7cb7f3070dcd0f5a96559e53a95ca00ea8447f10f777",
    "screenshots": 7,
    "frames": 406,
    "pairs": 372,
    "max_projection_delta": 0.02429034564939303,
    "max_scale_proxy_delta": 0.024290317890621527,
    "minimum_depth": 3.151072735539706,
    "max_fov": 1.128831646914226,
    "blocked": 0,
    "depth_guard_fallback_calls": 0,
    "restored_distance": 5.6,
    "restored_fov": 0.86,
    "restored_scale_blending": false
  },
  "previous_publisher": "5a23e77245296d4e976a31d3469324b7486734e6",
  "rollback_ref": "freeze/autumn-leisure-v-final",
  "status": "online_test_pending_human_acceptance",
  "files": {
    "autumn/index.html": "3d86e2e0e1300ef2b5ad43bd7f3d23f640f68148fcf1c9acbef3e7b3f13e4e0f",
    "autumn/boot.js": "ebde8788aa31f66e003da5d3757eaca26bd6339498b95fbc9a0570e9640f1ec3",
    "autumn/world.js": "db6d396aef37ffcd278e433a303ae34aeb004561b80de96205ad0aedee1ff2bc",
    "autumn/art-contract.json": "83bad64f93eceb389a46475e4f6b4889fe1f387c72e8b11f574eea2bea78cb21",
    "autumn/horse.glb": "fbddb2c97179eca896ec69c985cd9cc74540484510776c400df64e088e9f2414",
    "autumn/crow.ogg": "16026c1a65e185bdee21c95f341c306d3687ebf2d4660e7ff2fcaa2538396098",
    "autumn/asset-sources.json": "a31cce006b416bd337819f602d06c19a0bb3d5bc7fa8b3f68a9e434c926cc05c"
  },
  "independent": {
    "environment_triangles": 63076,
    "scene_meshes": 195,
    "preview_unchanged_files": 24,
    "shared_resource_locks": 16,
    "other_realms_files": 52,
    "public_paths": 67
  },
  "art_decision": "All existing browser gates pass; actual 21 screenshots reviewed. Local 28 frames use parallel framing compensation, max .5m offset, observed target step .981m during orbit settling, and radial change 7.943m to 3.593m. Size remains stable but background may visibly shift. Authorized test release only, not human acceptance. Software WebGL/CDP touch, physical phone and subjective seating still open. Faded tree silhouette remains visible at some angles. No additional work or full CI replay."
}
已独立复算21图SHA、1122帧、1117局部、938对最大投影变化.118396%，14次双向真实浏览器触控、359.35°、4静止、1.694倍缩放/平移.215m、坐姿袍1mm鞋4mm、连续转身坐下起身、0实体/硬射线异常、63076面195网格；28帧平行取景偏移最大.5m，观察到目标相邻帧.981m及距离7.943->3.593m跳变，人物尺度/方位不变但背景可能跳动，明确留给真人测试而非宣称完全自然。旧成功综合CI及真人五项保全；实际预览包仅4秋山文件改变，24其余字节一致。依授权测试发布，67公网与52其他五境独立核验待完成。冻结freeze/autumn-leisure-v-final，不改main/Skill，不使用Codex/付费API。


## FREE ROAM FINAL · 随心而游测试发布
{
  "world": "autumn",
  "stage": "FREE ROAM FINAL · 随心而游",
  "candidate": "5e4ea9248384fa615d163f3605f4467ee8405698",
  "verified_ci": 48925981310,
  "preview_artifact": 16595327533,
  "preview_zip_sha256": "59ea3bcb0a6fd9ae77dfa64daddf994f7c90db7d37bc650accf399cb6bf7ad86",
  "evidence": {
    "artifact": 16595712138,
    "zip_sha256": "7f6adb4793e707f1fb7fe48ade716080ee40eaf39e809bd705de01bad9a22d49",
    "screenshots": 24,
    "frames": 1694,
    "local_frames": 1686,
    "valid_pairs": 1504,
    "max_projection_delta": 0.0009436713443099487,
    "movement_samples": 99,
    "min_clearance_margin": 0.07989214408946188,
    "off_center_probe_margin": 0.08000000238418514,
    "blocked": 0,
    "hard_ray_failures": 0,
    "eye_box_hits": 0,
    "feasible_frames": 1686,
    "turns": 14,
    "transfer_samples": [
      7,
      8
    ],
    "rest_exact": true,
    "shoe_gap": 0.004000003720111722,
    "pavilion_outside_drift": 0,
    "pavilion_outside_rotation": -0.28
  },
  "reused_full": {
    "candidate": "689675e32a9e32134089487793e1d2eb60cd7074",
    "ci": 48834221659,
    "artifact": 16550896125,
    "sha256": "5466ecc816dce318ccb8b0bb19f435db04c4445122d80bb0e3fad68ba580026d",
    "preview_artifact": 16550755750,
    "preview_sha256": "94faf778e24accd2be054577971e6040d89d6d6891e16f6094c814c2e7adf7bf",
    "screenshots": 26,
    "movement_samples": 333,
    "travel": 47.93210987170218,
    "triangles": 63076,
    "meshes": 176,
    "seat_robe_gap": 0.00099999734,
    "shoe_floor_gap": 0.00400000372,
    "grass_mouth_gaps": [
      0.056261010811270475,
      0.008132631387619053
    ],
    "water_rms": 0.15576282369862993,
    "water_peak": 0.5836040377616882,
    "water_signal": 0.014018216835326301
  },
  "reused_previous_pavilion": {
    "artifact": 16551708255,
    "zip_sha256": "861c429d608e954ea28a7cb7f3070dcd0f5a96559e53a95ca00ea8447f10f777",
    "screenshots": 7,
    "frames": 406,
    "pairs": 372,
    "max_projection_delta": 0.02429034564939303,
    "max_scale_proxy_delta": 0.024290317890621527,
    "minimum_depth": 3.151072735539706,
    "max_fov": 1.128831646914226,
    "blocked": 0,
    "depth_guard_fallback_calls": 0,
    "restored_distance": 5.6,
    "restored_fov": 0.86,
    "restored_scale_blending": false
  },
  "previous_publisher": "4374cf7ca3793c467b5359498be6a79739fe676d",
  "rollback_ref": "freeze/autumn-leisure-v-final",
  "status": "online_test_pending_human_acceptance",
  "files": {
    "autumn/index.html": "2e3c2c3c7989f43da5e7e3546c06dd229356de5509e9caa76f0b7d11517cd46d",
    "autumn/boot.js": "496cbf2486e73b41951c5931403e36239ef68959ee51b89d199178e8d12ddb66",
    "autumn/world.js": "d69b851ce7618fe34c9d9d10b09980afac9674bb264612a745cdaafe64433132",
    "autumn/art-contract.json": "89c8de219bc89222dd3f1c703e6d4b76cfb06100443a16d17af705772a96f0d6",
    "autumn/horse.glb": "fbddb2c97179eca896ec69c985cd9cc74540484510776c400df64e088e9f2414",
    "autumn/crow.ogg": "16026c1a65e185bdee21c95f341c306d3687ebf2d4660e7ff2fcaa2538396098",
    "autumn/asset-sources.json": "a31cce006b416bd337819f602d06c19a0bb3d5bc7fa8b3f68a9e434c926cc05c"
  },
  "independent": {
    "environment_triangles": 63076,
    "scene_meshes": 195,
    "preview_unchanged_files": 24,
    "shared_resource_locks": 16,
    "other_realms_files": 52,
    "public_paths": 67
  },
  "art_decision": "Combined browser/CDP touch gates passed; independently reviewed 32 screenshots and recomputed raw sample data and ZIP digests. Physical phone experience and subjective seating/camera still require human acceptance. Prior optical framing compensation retained. Only authorized autumn test publication; no main/Skill changes.",
  "layout_evidence": {
    "artifact": 16596146378,
    "zip_sha256": "a0ebd4b19365ac27638b0d789c7f97a53ec1538cb3652627bbc2822e952a2ecf",
    "screenshots": 8,
    "layouts": [
      [
        844,
        390,
        0
      ],
      [
        844,
        1827,
        0
      ],
      [
        1827,
        844,
        90
      ]
    ],
    "zoom_ratios": [
      2.1153846153846154,
      1.8903107926168052,
      2.115382267878606
    ],
    "pan_distances": [
      0.20573220841267076,
      0.20573205258803035,
      0.20573234719123887
    ],
    "outside_drift": [
      0,
      0,
      0,
      0,
      0,
      0
    ],
    "outside_capture_power": [
      1,
      1,
      1
    ],
    "cancel_released": true
  },
  "reused_pavilion_entry": {
    "candidate": "6bbfe364528541c565291b012b824bac838e2b60",
    "ci": 48851116581,
    "evidence": 16558006789,
    "preview": 16558676399
  },
  "reused_compact_joystick": {
    "candidate": "e30846dba655e89e33badbe2318e2d5570b9f83f",
    "ci": 48852440060,
    "evidence": 16559297291,
    "preview": 16558878855
  },
  "reused_prior_pavilion_release": {
    "candidate": "05798cf164569b102cb823d049869165409904e2",
    "ci": 48848199995,
    "artifact": 16556949485,
    "zip_sha256": "0e07b7968603a0788829221fda8e604565b44c02cf518638925f8c250a3c0f04",
    "metadata_ref": "4374cf7ca3793c467b5359498be6a79739fe676d:autumn/release.json"
  }
}
联合两组成功CI48925981310，实际三包SHA复算、32图逐一SHA及目视、99触控移动、1694帧/1686局部/1504对最大投影变化.094367%、两偏心探针净余量.080000m、零实体/硬射线异常、亭内区外旋转-.28rad且位移0，坐下起身恢复；三屏区外6次误移动0、跨区满量程、取消释放、双指平移各.205732m。实际包28文件中24字节不变，16资源锁一致；63076面195网格。仅发布四秋山已验blob和release元数据，52其他五境文件对比当前发布基线，60公开包文件及67公网响应。现阶段待发布CI和独立公网复验、实体手机真人验收。不修改main/Skill、不使用Codex/付费API、不重复旧CI。


## WORLD SOUL I · 天地有情 · A/B测试发布
基线 343fe66757fd2cef8c5e27233c395f5ba17fe201 已冻结 freeze/autumn-free-roam-final，真人五项确认。A海天无垠 74fd2aecfa44fecca7b97b5ec7852dde4e540d69/CI48930518119/证据16597423316/预览16597537999；B雨落檐前 d02f35dec7f0bb0fb705cd14bb9ddf0f8a79f300/CI48930528053/证据16597143361/预览16597587822。五个实际ZIP哈希与37张截图哈希一致；A同镜头远岛A/B差48663像素，三组1872新增面，40893面150网格，14985探针4856通行，154移动；B 64050面116网格，3969探针802通行，44.1kHz独立复算5.2s PCM RMS .0457940267058、峰值.181311518，输出开.01675558/静音0/恢复.01170844。两实际预览各25文件，仅4文件字节变化，各16资源锁通过。仅发布8已验blob及2release，原60文件、67公网、其余50公开文件逐字节保全（含秋山全8）。C咫尺天涯bc04a9074b8c84d3fa783289ccbb77245d1b4bd3/CI48930676429/证据16597173567 SHA256 e1c1b4384b1f2279dc4a3fd102dcf60fab0b1bc5f2bcb7acce62c60da45075b4，6真实菜单导航/三设置继承/原游记不变，未接入正式HTML，未验证空间门、六境统一紧凑轮盘或离线。C继续隔离。A/B实际设备艺术与听感待真人；不改main/Skill、不用Codex或付费API，不重复成功CI。


## WORLD SOUL II · 方寸天地 FINAL · 发布
{
  "stage": "WORLD SOUL II · 方寸天地 FINAL",
  "candidate": "ae0d6c0043289ace15c6cc34ee37dc9a1bf38e50",
  "previous_publisher": "7da3c716e307bb85496ecfc1ef385b22d0b5c36b",
  "status": "online_test_pending_human_acceptance",
  "files": {
    "game.js": "fdf65e20c140e8cc443750fa92d86d46989b8a278772b8877597e878193bc9d6",
    "assets-lock.json": "e2a3c206731fc3361c2cff94efff25cf93588fc82e4a94dfde9b3c8c7d7bba32",
    "sw.js": "64ee446ba423dd64ba78f0f67f8ad0550dba9b7f16e2ce7ebdf9b251b6e51c22",
    "peach/index.html": "b9125a55acf47e02ee0afeaa62ef83b0b7a4f12140e886683750c491ad02a3b3",
    "peach/boot.js": "53dc1529bda4964e5115a18fc4b336e69b7923c549df85812806ed34d7be7ee4",
    "peach/world.js": "f8709cbec9ca11bc3c1f9c6922dc7a3adb28d68ee950d45e02affc2192640f55",
    "snow/index.html": "2b36fa6b7c78825eae631eb4780efc2db3d81285299d4e071ffec23d46b33f35",
    "snow/boot.js": "22ad4c9eeae9c3cedb303ed79b505a5c29fcde46ae063c6ff2d2acc4c26dc3cf",
    "snow/world.js": "57e5b76fe83eed8aeeef9313e3cb46e075eab1671f40707e0bb8850f9971ed94",
    "jiangnan/index.html": "a9ae6fcaa94db888e1a8d0e6bb6739550c03a0d6b10b0f73d4710e31d00b666e",
    "jiangnan/boot.js": "07e21b19f993c5a7205a5c3353ae44768da18fe563accbc2b00facc41057a34f",
    "jiangnan/world.js": "396cf220fdcb82ca18a4aca5dedd74064c2920e8f1372b6d8e08f28c0cbadfdb",
    "moonsea/index.html": "19c3a48abbe16cfb80396101df710c166bbab76f45b385c30defbc46740951a6",
    "moonsea/boot.js": "b23f6a9ecb1000ab90ce17f1196c0427032e8856a6e256f77465363d73e816c0",
    "moonsea/world.js": "d32df9b82b5d4cfddacacc5adad09c95516365d5f15a1325dcf688884a60417b"
  },
  "layouts": 18,
  "original_layout_evidence": [
    16597843976,
    16598053396,
    16598048409,
    16598805613,
    16598154412
  ],
  "integration_candidate": "f906d1074525c7d0a5d467c3afa6bd238f53d796",
  "integration_ci": 48933065554,
  "integration_artifacts": [
    16598607052,
    16599520324
  ],
  "cache_upgrade_candidate": "a9c5ea3e195f7c65e53a64f9602d568b9a52ffad",
  "cache_upgrade_ci": 48933443854,
  "cache_upgrade_artifact": 16598502895,
  "offline_ci": 48935251738,
  "offline_artifact": 16600325170,
  "offline_zip_sha256": "009a02cc7ab8992a58dfc2549d990a577205dd7c333635d971aae44206f6b220",
  "offline": {
    "tcp_refused": 3,
    "uncached_failures": 3,
    "requests_before": 40,
    "requests_after_reload": 40,
    "requests_after_touch": 40,
    "navigator_online": true,
    "frames_before": 8,
    "frames_after": 58,
    "gl_errors": 0,
    "orbit_displacement": 0
  },
  "frozen_autumn": "343fe66757fd2cef8c5e27233c395f5ba17fe201",
  "frozen_autumn_files": 8,
  "resource_locks": 16,
  "space_gate": "isolated_not_published"
}
保留原历史发布检查：对上一发布精确字节执行原全部合同，再覆盖15个实测运行文件与5份增量发布记录。最终60文件、40原字节、秋山8原字节、16资源锁、67公网URL（更新实际版本参数）；空间门未接入，未修改main/Skill，未重复成功CI。根断源启动和触控为实际关闭HTTP服务、三次TCP拒绝及未缓存请求失败、40→40→40计数，浏览器navigator.onLine仍true如实保留。实体手机待验，非六境全离线证明。


## WORLD FREEDOM I · A/B固定测试发布
{
  "autumn": {
    "stage": "WORLD FREEDOM I · 天地无疆",
    "candidate": "6180a7b67b78e49a30cf054e0a35bedb1221af8a",
    "ci": 48937622429,
    "artifact": 16600538057,
    "zip_sha256": "8666f955a3e809ed73d73747dbfaa81ad382fd0c038797678f147aca3c5acbf6",
    "reused_ci": 48936706942,
    "reused_artifacts": [
      16600821086,
      16600717385,
      16600522850
    ],
    "old_points": 809,
    "new_points": 1217,
    "ground_rays": 408,
    "movement_samples": 152,
    "pavilion_frames": 861,
    "triangles": 63076,
    "meshes": 195
  },
  "moonsea": {
    "stage": "WORLD FREEDOM I · 潮起有情",
    "candidate": "df9850511717f783c355c7c004f6eb401113680a",
    "ci": 48937708100,
    "artifact": 16600742533,
    "zip_sha256": "1200672ac1b88079af94f9c2cf1b8ec8d7c91d28114742fc8cc00b6f830984e7",
    "reused_ci": 48937299532,
    "reused_artifact": 16601186718,
    "crabs": 2,
    "crab_safe_probes": 34,
    "triangles": 43715,
    "meshes": 164
  }
}
复用先前成功证据，实际下载11张新截图并复算。秋山原冻结ref与方寸天地冻结ref不动；新发布仅覆盖两个world.js已验字节、4个启动查询版本、2增量release，保留52其他公开文件和16资源锁。此前完整发布合同先按上次精确字节重建，然后最小覆盖。C昼夜、D穿越仍独立；未修改main/Skill，不重复成功CI。真人验收待完成。

## WORLD FREEDOM II · 海阔心自在固定发布
{
  "stage": "WORLD FREEDOM II · 海阔心自在",
  "candidate": "1fc0595bf997d3b5a02962364d6bcc18205f19ed",
  "ci": 48938745505,
  "artifact": 16601571629,
  "zip_sha256": "8c132a4d027589ce0f7d2bb244cedfc7bc2b1a572bb207fbd263c14018fea0a1",
  "previous_publisher": "844edaefdcb8b197ab88389c6a3403d66baaf881",
  "status": "online_test_pending_human_acceptance",
  "files": {
    "moonsea/world.js": "8ed4963175b431ff1f18631feba2b20c2c8f18a96aa7862bfd894ca9f63d4c45",
    "moonsea/boot.js": "706fd9c66355aad52f455d1424bbe1d1d0600aaa7a22bfe5e4a594886f4f3576",
    "moonsea/index.html": "ee754605532f60d3418acca435bb14098949cf6fa1d3dd10e913909296b13d72"
  },
  "old_points": 1205,
  "new_points": 2055,
  "added_rays": 850,
  "max_ray_error_m": 0.0030000000000017235,
  "real_moves": 53,
  "max_z": 10.765359934149032,
  "triangles": 45555,
  "meshes": 164,
  "rollback_ref": "freeze/world-freedom-i-ab",
  "reused_beach_artifact": 16600742533
}
复用历史全部发布合同，重建844edae字节后仅覆盖海月world及2启动查询版本、release，共4文件；其他56文件及资源锁16不变。旧冻结A/B、秋山与方寸天地保持。C/D不混入，实体手机待验。

## WORLD FREEDOM II · 一步天涯 · 正式最小适配器候选（BLOCKED BY C）
基线5d7f162海岸发布提交；复用bd4e9ab/CI48937855461/16601510413及竖屏16600259024。新travel-shell实际HTML接入与6 boot早期方向/viewport恢复、可信原链接、原三境world-gates go桥接、一次性严格目标时钟快照与原三设置、游记指定天色、校验共享资产缓存和失败撤罩。保留旧空间门实验，不替换原木门/游记/云门，不增加地图。此提交只是适配器源码准备，C协议未全部验收，故没有CI、没有发布；合流时必须接入精确成功C与A，补根SW shell/版本及必要资源锁、原门/游记回归、真实六境通行、首次进入/无重复确认、固定和自动时间、无凭证/过期/错误目的地/网络失败、原生全屏降级，不宣称目前正式运行通过。

## WORLD FREEDOM II · 一步天涯 FINAL · 实际合流
A公网5d7f162/CI48939131283，16601890498/16602050626 67/67、56不变、16锁。C 79f5b06/CI48939394528根16602216168(1497渲染帧)海月16602320349(119采样/不透明天体落海平面，目视无原灰影)，四境成功证据16602040531/16600864439/16601895454/16601716732，6个真实源码哈希复算一致。D适配器a016699实际合入C；海月以A宽岸为底只移植时钟块/调用，保全海岸地面与生态。代码审查发现固定模式外部freeze时根已固定索引和海月同标签中间色需同步，补最小固定状态同步，不重跑120s成功CI。原云门/木门/游记保留，原三设置及固定/自动交接、首次方向提示、手动横屏viewport降级、14资产校验复用；归心岛菜单补三新境入口、原子境返回链接走同凭证；新根SW缓存名及travel-shell、game锁实际SHA更新，六boot/world查询更新。真实正式源码两组横/竖导航、游记保存/跨境重游固定天色、root Worker shell缓存验证、过期凭证负例；待验旧缓存升级、断源、网络失败和原空间木门专项，不提前发布。旧空间门新造型隔离，main/Skill及冻结不动。

## 一步天涯 FINAL · 双布局成功，必要收官补验
9c0d2e11/CI48940245857双组通过，实际16602611119 SHA256 96dc3a11b3336fe7a9fe54e1394c776dc02abda091f65abf92dac89bae2743ad、16602033075 SHA256 4663f2c88f5c765d78351f737ff0c563d5d1747471c24d76ccb13e8b78e7aa3e；独立复算24截图、24跨境（20自动/4固定）、无重复进入确认、每布局14共享资产一次请求、两过期拒绝、16锁及3新shell文件。全部运行源码保持9c0d2e11字节，仅补最后两个专项：旧公网5d7f162完整根shell真实启动→更新→新worker稳定接管和实际哈希→真实关HTTP/3 TCP拒绝及3负例→断源重载和触控；原云门真实到达、桃源/雪境以原通行探针规划安全路线并真实CDP触控、木门开合及portal可信穿越，原时间继承与缓存。无重复双布局/120s CI，10分钟上限，不动main/Skill/发布。通过才收官。

## 一步天涯 FINAL · 缓存断源成功，木门缓存实证复验
7208c067/CI48940788065缓存组实际产物16602167751 SHA256 c4b8cdea2bbdab5be0cf7f5bbb838624852057e2688567babd6b54d9d255abc1：旧shell精确启动、新worker连续两次稳定、6新shell文件哈希一致、旧shell清除且共享资产保留、HTTP监听关闭、3 TCP ECONNREFUSED和3未缓存负例、63→63→63请求、断源7→62帧及自动120s、真实触控/零误位移；3图复算一致。门组16603025144 SHA256 3b6b4f3c6028f5f7335e456bf56a25521c7e2ecaf1c54e6c3a282a225c6aba0d，3登记图复算一致，原云门实际到达[-1.6040143,1.6722961]并进入桃源，桃源安全路线到[2.5469694,-.9796138]、木门70°开启、实际进入雪境且继承clock/prefs、无错误；仅读取rec.cache.reused时null TypeError，尚未验雪境木门。实际14共享资产各仅请求一次。travel-shell的2.5s Promise.race超时或异常允许cacheAudit=null，无法从既有证据区分原因，不能推定运行缓存故障。只修门组测试判据：每次真实跨境前后请求计数14不变，直接逐字节复算目的cache 14资源大小/SHA256，存在预热记录时仍要求14/0miss，null原样记录；全程14请求各唯一且哈希一致，保留原真实门、物理、时间、偏好断言。仅复验失败门组（完整路线必要前置），复用缓存成功组和24次正式跨境及全部六境昼夜成功证据。运行源码不改，未发布，冻结/main/Skill不变。

## 一步天涯 FINAL · 原云门/桃源木门缓存实证成功，雪境末段独立补验
391c31b/CI48967704899实际16613787348 SHA256 f3d22c7c7be8d4f54de323d6d6652482aade4354f290c1d945cc7de6074cb903，4登记图SHA一致。两条真实路径home→peach→snow成功（桃源实际木门70°），两目标14缓存逐项大小及SHA复算28/28、请求14→14→14、14请求唯一且锁一致，第二预热记录null原样保留，无重复下载。失败仅雪境目标寻路，原目标[2.75,-.035]距火炉[2.1,.1]约.664<.78，且邻座碰撞，脚本不应强制中心点。仅雪境独立冷启动→设置→安全门前范围候选采样(内缩.15、16方向.12净空)→.1栅格真实walkable规划→实际触控→木门70°→归心岛真实穿越、14共享目标缓存SHA与零额外请求；保留原门及碰撞门禁，不重复两条已成功跨境或缓存专项。仅测试脚本及记录，不改运行源码、不改main/Skill、不发布至最终成功。

## 一步天涯 FINAL · 雪境木门实际归家成立，冷反向缓存竞态精准修复
候选a0d9abf/CI48968509242 实际产物16614586053 SHA256 a23a52753f609c5ce7888acd31e628bf4fd3dca24e2630381b5dc3c6c2966624，两登记图哈希一致。原中心不可行、9安全候选、5真实waypoint全部walkable、雪门近点[2.80142097,-.51448947]、角度-1.2217304763960306弧度、实际归心岛ready/receipt portal/clock同epoch/偏好继承/无重复提示及无JS错误。失败为真实网络24而非14，10个分片02~11重复请求；目标根cache初始冷，原2.5s prewarm竞态导致导航时复制未完成，receipt.cache=null。仅修travel-shell反向to=home的预热：4并发批次逐项原大小/SHA校验及持久化，等待完成后才离开，12s上限超时取消返回(保留15s总兜底与原门recover)，其他目的地原2.5s策略保留，正常存储不可用时原降级不取消。仅必要失败路线雪境冷启动→归家，明确目标根cache初始0、14复制/0miss、14实际请求各一次、14目的缓存逐字节SHA+size、实际新版root worker缓存travel-shell哈希；复用其他成功路线、24跨境、六境时钟及16602167751旧缓存升级断源证据。运行变更仅travel-shell，不改场景、木门、原锁、main、Skill；暂不发布。

## 一步天涯 FINAL · 正式固定发布
{
  "stage": "WORLD FREEDOM II FINAL · 一步天涯",
  "candidate": "859cd775df8c3baba4a4d61aee0f35a384d7b454",
  "previous_publisher": "5d7f162a4d5e830d11d9070e090a4065da2e744d",
  "status": "online_test_pending_human_acceptance",
  "files": {
    "index.html": "d09f9ba85f4c3cc747e1958ecf38cbe43c57165bd87f2b94d2bc4451368c631f",
    "travel-shell.js": "b3dea171d5c97c5eee23b5a9bee7c64b39be04ae09839041756e64214347d823",
    "mobile.js": "7e92c36848b06888a6216c31b3150423c0fbe5fc26af70a8f2e78e8a13a5cca0",
    "world-gates.js": "1d60c3c6038432731a953946242efaa5f603055be6f030f170694df1ff0342bf",
    "assets-lock.json": "ef36ad12b57e9463bcbe9e0d6be8a87ec6e5f0226d93826052d282cb77385240",
    "game.js": "29b8a7abe51da9078ff98bf70d21044943b6d6923194b8c3ef539d192aac4fa4",
    "sw.js": "3bfa8fa4e27587bd7fa7e2c40da07f16c19bb8ccc045d8f806d67df8529bbc5e",
    "peach/index.html": "4b0ab16122283f1df263f6c43f5b78bb862b017eba44cfb2a431ed891c6bb590",
    "peach/boot.js": "777608858f6264601c1e1824d1a7b8051bf4b45f09031f83a2c97e1b23307b9b",
    "peach/world.js": "ac4cc112e34864d675df846fa2e6a9d6ae31024ad60fdd9ef5af0be14222a616",
    "snow/index.html": "eef01b1c74a10f69ee7aa5a804428cb8fff91c4da27fa8df38717634318c2348",
    "snow/boot.js": "4ca20fc0d047826bd80e939618588192292c22ab4a8b61618eea3c68163023f5",
    "snow/world.js": "23a46a23ac6e8e5fa946758092b825104315707b3dcb3ac2a0a4b1355626f835",
    "jiangnan/index.html": "341d895f6ae7320a22ffe3943beada5e7c1a53971f63fc8b77df6b502d626c3f",
    "jiangnan/boot.js": "2737ae3dba0a541af48bf162f773bd7eee55a7a6c52e9ba06b95a6762cb7337c",
    "jiangnan/world.js": "3f81b9872f11755f17f56d73336de6e0cfa13d797b51831413d9137a4856306f",
    "autumn/index.html": "5a04fc393dba60d7e7516010538e257b6050d3b1bc0700f55f2513ac1d02051b",
    "autumn/boot.js": "ce2fc556c9353ffcca4c0bcaa388c8dc65b456e1fae5c9145428d6f19df58345",
    "autumn/world.js": "fff7ebd941aa57fa6d9b72e5ca59fab590628c7ffa3427486d5b975f73162ff1",
    "moonsea/index.html": "21bfba18b46719defbc610b4d337b4e8f2e6c75ab844bd4bcae1aeae9188d296",
    "moonsea/boot.js": "e43d114ff248f83d831ae8d98278ba051d93fb400a634179d73b375d33f41b35",
    "moonsea/world.js": "aa3c744b0fdbba6a46d5936e1b1e0357ff86de85c687d179b70cd78d041cdb88"
  },
  "clock": {
    "cycle_seconds": 120,
    "realms": 6,
    "candidate": "79f5b06b410714c942388c71a4f7e13f3d78432c",
    "ci": [
      48938913384,
      48939394528
    ],
    "artifacts": [
      16602040531,
      16600864439,
      16601895454,
      16601716732,
      16602216168,
      16602320349
    ]
  },
  "integration": {
    "candidate": "9c0d2e11f320c747d5543e56a54ecfd9ac5e548a",
    "ci": 48940245857,
    "artifacts": [
      16602611119,
      16602033075
    ],
    "routes": 24,
    "old_travel_sha256": "5767d56875493ace932e78b8637a3fd8150816427e806ac0376cd016a34743dd"
  },
  "offline": {
    "ci": 48940788065,
    "artifact": 16602167751,
    "zip_sha256": "c4b8cdea2bbdab5be0cf7f5bbb838624852057e2688567babd6b54d9d255abc1",
    "requests": [
      63,
      63,
      63
    ],
    "tcp_refusals": 3
  },
  "original_gates": {
    "ci": 48967704899,
    "artifact": 16613787348,
    "zip_sha256": "f3d22c7c7be8d4f54de323d6d6652482aade4354f290c1d945cc7de6074cb903",
    "routes": 2,
    "target_cache_hashes": 28
  },
  "reverse_cold": {
    "ci": 48983516516,
    "artifact": 16619734952,
    "zip_sha256": "eca7e89e308ae531a77c5d925164af75ab543def721d7f2809fa28894401f83c",
    "cold_root_entries": 0,
    "copied": 14,
    "miss": 0,
    "requests": [
      14,
      14
    ],
    "target_cache_hashes": 14,
    "worker_sha256": "b3dea171d5c97c5eee23b5a9bee7c64b39be04ae09839041756e64214347d823",
    "door_degrees": 70
  },
  "cache": "celestia-shell-freedom-clock-passage-ii",
  "resource_locks": 16,
  "space_gate_art": "isolated",
  "scope_note": "Root offline evidence reused for unchanged shell and scene code; new travel-shell exact worker bytes independently verified by reverse cold route. Physical phone acceptance pending."
}
历史合同逐层重建5d7f162精确字节，再覆盖22个实际验收运行文件（21原文件及1新增travel-shell）与6发布记录；61公开文件，33原字节保全，16锁，69公网URL（含实际travel-shell和mobile版本参数）。其他资源和地图不改，新空间门造型隔离。复用既有成功CI，不额外运行开发门禁。根旧缓存与断源为旧travel-shell成功证据，最终唯一运行差异的反向复制与Worker实际字节独立成功。真人验收待完成。

## WORLD UNION FINAL · 六境同心
保留正式发布6b879cef/CI48984021392的69公网证据；原木门、原三境游记、travel-shell、六境时钟与所有world/game源码、16资源锁不改。归心岛实体门及统一菜单五去处，三新境各一归途门；复用9f84aa9空间云门2892面样板，19路面和16完整脚印安全探针，非阻挡模型，失败则保留菜单。正式HTML版本及根shell缓存名更新，真实三条新增去回路、固定轮盘行走、交互屏蔽、偏好/时间、14目标缓存哈希及零重复请求；新增采样点击→导航→可玩时间，不以CI软件渲染代替手机性能。用户新反馈：声音连续、快速切换与资源预加载单独评估，暂不重构或同时加载六引擎；归心岛成熟亭阁为系列母本，秋山适配独立艺术验证，现阶段不动亭子碰撞。未修改main/Skill，不使用Codex/付费API，不部署至门禁通过。
