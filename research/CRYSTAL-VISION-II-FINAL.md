# CRYSTAL VISION II FINAL · 动静相宜
Decision: archive the experiment, do not adopt or publish. Engineering checks passed, sustained actual idle clarity did not. No product defect requiring code correction established. Do not loosen gates or force the caps. Physical GPU outcome remains unknown.

Stable f128e7aefc57c44a25f173d4cafa4232c0c917db, Crystal I archive 257a06c112a080f6bad6bc5a6f16d3f277e2ab98, exact tested candidate cf7b48b34f0de3611d95b1e9d268ec1427a89bdd, CI48143759794 policy and DPR2/DPR3 all successful.
Three verified ZIP size/SHA256/CRC:
- 16208301290 39638 bytes 27cab78d3d533fa638590aae592807cbd4d236db1472fc60f4e8711cbb4fff3a
- 16207343245 10557580 bytes e9c7815ac07a1e842b42b2af2d28bd398c659216dd4d18379205262a3117cdc8
- 16207462763 18339733 bytes e9740c3ac58fb1fffaf3bacd021c21b93b6fbccba8afa5ab83c89b8823e60ec4

Synthetic: 9564 rows across four healthy/layout/backoff/cooldown scenarios, plus separate severe/slow cases. This proves logic under supplied time samples, not real GPU.
Actual SwiftShader: 1899+1597 adaptive phase rows and 480+480 fixed-cap live rows, zero recorded unsafe/GL/reward failures and all actual sample MSAA4. 160 trusted pointer events (40 down,80 move,40 up); actual camera drag, joystick, pinch, original route. Camera/joystick event-to-state/render-hook latency recomputed, not input-to-photon. In all held-camera rows scale .75. Actual automatic mode only reached 1.25 for four short probes. 18s idle results end .75, no sustained clarity. Probe transition timestamp durations DPR2 150/200:425.3/435.9ms; DPR3 150/200:482.9/456.9ms; sampled raised frames 5/5/4/4. No repeated oscillation in observed windows. Live crane clock advances ~17.8–18s across idle windows, all rest/takeoff/circle/landing modes recorded. No claim full every-island animation regression.
Moving test-reported 60-interval P95 A1/B150/B200/A2: DPR2 111.1/112.9/111.2/113.4 ms; DPR3 152/153.2/151.6/148.8. Independent all held-pointer intervals P95: DPR2 111.1/111.6/111.2/112.3 (87/88/87/87); DPR3 151.6/147.6/149.8/148.8 (86/88/88/87). Gates pass but DPR3 B150 has 16/60 >100ms versus A1 7/60, A2 6/60; no general improvement claim. Latency event-to-render-observer camera/joystick ms DPR2 A1 8/11.8, B150 5.1/13.1, B200 6.3/12.7, A2 5.8/12.8; DPR3 A1 9/14.9, B150 6.8/14.1, B200 4.7/48.4, A2 10/16.3. Actual gestures started after automatic backoff at low scale, not while at high cap; high-to-touch latency and actual hardware thermal remain unverified.

Fixed-cap diagnostic (fixture override, never automatic attainment):
DPR2 both caps identical 1688x780 =1316640 pixels; DPR3 1801x832 =1498432 and 2080x961 =1998880; A 633x292 =184836. All 16 native PNG SHA/size verified and all 16 device screenshots dimensions checked. Four native A/A byte-hash and device RGB pixel equality. DPR2 B150/B200 pixel-identical in both skies. Same CSS-size review of all four composites and actual idle screenshots: fixed caps improve rails/roof/crane outlines over A, DPR3 marginal 200 vs150 small, actual auto idle screenshots no sustained clarity. CI CJK font fallback not product defect.
Raw P50/P95 ms (A1,B150,B200,A2):
DPR2 day 60.9/79.6,152.2/161.6,153.2/161.1,60.7/65;
DPR2 night 61.2/66.2,153.5/158.2,153.8/169,60.5/66.4;
DPR3 day 80.6/92.9,231.7/284.9,280.9/295.7,80/86.5;
DPR3 night 79.8/86.5,230.8/236.4,279.6/288.2,80.6/87.5.
DPR3 150 vs200 cap cost rises ~21% P50 with small visual difference. Each fixed-cap live group has 60 raw intervals. No inference of physical device frame rate.
Inventory unchanged each run: 480 meshes,155 materials,3 textures,91 transforms,3 lights,1 camera,0 postprocesses. Explicit synthetic pagehide dispatch invokes actual scene/engine dispose once each; not GPU memory leak proof or real background/foreground lifecycle. No full thermal/physical device test.
Keep original modes/default and stable main. No experimental human A/B release because sustained actual benefit was not established under measured conditions. Stop this direction rather than lower thresholds or add geometry. If later authorized, consider measured bottleneck isolation or existing high mode on physical phone before any new strategy. No additional game changes, CI, merge, deployment, Skill, Codex or paid API.
