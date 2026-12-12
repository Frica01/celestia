# WORLD SOUL I · 咫尺天涯 I
基于已真人验收冻结发布 343fe66757fd2cef8c5e27233c395f5ba17fe201；六境真实源码保持原字节。旧world-gates只覆盖home/peach/snow，不覆盖江南秋山海月。独立lab通过测试HTTP服务仅注入附加菜单，六境实际加载、可信点击导航、一次性独立sessionStorage凭据，继承画质/固定或跟手/旋转或平移，保持每境默认天色与原游记，测试原生页面不改。尚未验证全六境自然空间门、统一紧凑触发区、离线穿越或实体手机，禁止当成正式功能发布；待实验价值与下一阶段设计。CI 10min，无main/Skill改动，无Codex/付费API。

CI48930622902失败于node --check：Invalid regular expression flags，测试HTTP路径剥离改为startsWith/slice，未执行任何浏览器验收。只改测试与快照，不改变lab脚本及六境源码；A/B独立继续。
