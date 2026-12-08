# CRYSTAL VISION I FINAL · 明若琉璃

Decision: ARCHIVE diagnostic, reject continuous B2 default; recommend separate opt-in static-view HD/dynamic responsiveness experiment, not implemented or authorized for release here.
Human-accepted stable game f128e7aefc57c44a25f173d4cafa4232c0c917db; tested initial 5ed564a706adfe0db2bd5a00ac479aae31bd100a and remaining 58a127f3dc2794b15633d97856d9bf0e62f345d0. No production or artistic source changes.

## Evidence
- CI 48133319883: DPR2 pass six cases; DPR3 first two daytime cases complete, subsequent timeout retained; no product fault established.
- CI 48138652313: DPR3 remaining four cases pass, actual acknowledged wheel pulses and original homeway round trip.
- Recomputed all three zip digests and CRC: artifact 16200757656 (19860696 bytes, 4761be50916037fe2b6f0854e2acd7ec20cb8257b3066488aa3a1b1172618080), 16201076347 (11778457 bytes, a839af35595d52303e6807ad848aafcf595e32cd965dcdb8754566675b61986b), 16202853308 (21884798 bytes, 995547d4a6e34043c098a9f18140b6034b6383829a8f661225fa880c2d7f3c47).
- 12 unique DPR/sky/zoom cases; 96 PNGs, 48 native hashes verified against recorded hashes, physical device screenshots 1688x780 or 2532x1170. All 12 A1/A2 native PNG byte equality and decoded device RGB pixel equality. All 48 state checks: same fixed logical clock, position, rewards and camera, walkable/safe companion, no GL errors; actual default framebuffer 4x MSAA, one sample buffer. Real renderer ANGLE SwiftShader, not physical GPU.
- Actual auto history in all three runs reaches .75 at Horizon from 1.5. 844x390 CSS; A 633x292 (184836 px), B1 1266x585 (740610 px), B2 DPR2 1688x780 (1316640 px), B2 DPR3 2080x961 (1998880 px). Original 2MP budget maintained. Actual projection: DPR3 night 2.4x crane bounding-box height 45.527/91.210/149.834 px (A/B1/B2); DPR2 day .75x 14.215/28.478/37.971 px. Projected bounds, not visible-pixel segmentation.
- Actual same CSS-size visual review: low A clearly softer roof/rail/character edges; B1 substantial improvement, B2 finer edge detail especially crops, smaller marginal whole-screen gain. Bright day pale surfaces retain low contrast and high luminance; resolution alone not all causes. CI Chinese glyph fallback boxes are environment limitation. No independent human blind ranking.

## Raw interval recomputation
Each DPR/profile 360 intervals; 2880 total. Floor-index percentile (same per-case rule), milliseconds:
| DPR | profile | P50 | P95 | P99 |
|---|---|---:|---:|---:|
| 2 | A1 | 77.9 | 114.5 | 146.9 |
| 2 | B1 | 146 | 176.6 | 272.6 |
| 2 | B2 | 207.7 | 378 | 432.8 |
| 2 | A2 | 77.1 | 89.4 | 119.1 |
| 3 | A1 | 67.8 | 94.8 | 103.7 |
| 3 | B1 | 149.4 | 163.4 | 207.2 |
| 3 | B2 | 287.5 | 327.2 | 522.3 |
| 3 | A2 | 68 | 96.7 | 110 |
DPR3 pooled across two runners, not one paired hardware session. Within each case B2 P50 exceeds A1 and B1. Remaining DPR3 240 per profile P50 A1/B1/B2/A2 78.3/152.9/305.8/78.4 ms. No FPS/thermal prediction for real phone. The frozen logical clock for visual snapshots and live animation for timing are distinct.

## Follow-on, not implemented
Separate experimental adaptive clarity mode: preserve original modes/default, compare modest capped 1.5 and 2MP candidates with actual motion/idle triggers, hysteresis, resize churn, immediate input response, long-frame and thermal risks. Idle still has living animations, so do not freeze life or claim static frames cheap. If no perceptible same-size benefit within real device responsiveness budget, reject. No additional geometry, MSAA increase, unvalidated sharpening, map or gameplay. Do not merge/deploy or edit Skills; physical phone A/B needed for adoption. Original diagnostic timeout retained as resolved coverage, exact cause not proven.
