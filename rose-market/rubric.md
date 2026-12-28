# 验收表 · 每行独立判定

按 README 启动。每项满足该行全部条件记“是”，其余记“否”。全部为“是”才通过。金额单位为元/扎，读数与预期之差须为零分。视口按 CSS 像素设置，缩放 100%。对照 [原始委托](REQUIREMENTS.md) 与 [原始数据](data/quotes.json) 复算。

| 项目 | 操作和通过条件 | 实现位置 | 核对证据 |
| --- | --- | --- | --- |
| R1 视觉 | 全期有五个共用日期列。北市玫红线为两段，2 日到 4 日没有连线。南市青绿线连续经过 3 日。该列有斜纹和缺报标注，图例、单位可见。 | src/data.js 的 loadQuotes，src/charts.js 的 series、column | [桌面](evidence/desktop.png) 和 [手机](evidence/mobile.png) |
| R1 定量 | 逐行比对北/南报价与差额，依次为 10/11/−1、12/10/+2、缺报/13/—、15/14/+1、13/15/−2。四根柱依次在零线下、上、上、下。区间 5 天，可比 4 天，均值 0.00。 | src/state.js 的 market、summary，src/charts.js 的 column | [实测表](evidence/measurements.csv) 的 full |
| R2 功能 | 从 2 日拖至 4 日，重置后用起止日期复做。两次均显示 02、03、04 三行，走势保留五日上下文，柱图和摘要一致。重置回到五行及 5 日核对卡。 | src/charts.js 的 bindChart，src/state.js 的 range，src/app.js 的 render | [拖选结果](evidence/range.png) 和 [运行记录](evidence/console.txt) |
| R2 定量 | 2 至 4 日恰有两根正柱，分别为 +2.00、+1.00。均值 (2+1)/2 = 1.50，可比 2 天。仅选 3 日时保留 1 行，可比 0 天，均值为“—”，价差柱为 0 根，无 NaN 或 Infinity。 | src/state.js 的 summary、money，src/charts.js 的 column | [单日](evidence/empty.png)、实测表 02-04 和 03 |
| R3 功能 | 在 2 至 4 日内点图中 3 日。卡片显示 6月3日、北市缺报、南市 13.00、差额“—”及排除提示。高亮列与行对应同日，均值仍为 1.50。点表中 2 日后北市较高，前一天禁用。 | src/state.js 的 select，src/app.js 的 select、render | 运行记录 inspect03 和 [验收记录](evidence/acceptance.md) |
| R4 视觉 | 两端分别测量，文档横向溢出和相邻日期标签交叠均为 0 px，摘要、图例、控件不遮挡，日期输入和重置各高至少 40 px。 | styles.css 的 .layout、.dates、.stats 及媒体查询，src/charts.js 的 drawChart | 桌面、手机及实测表 |
| R4 功能 | 390×844 通过日期框选 2 至 4 日再点 3 日，两个日期框与图、表、核对卡符合 R2、R3；全期重置正常。页面加载 JSON 及四个模块均为 200，未捕获异常为 0。 | src/app.js 的 start、render，src/data.js 的 loadQuotes | 运行记录 390x844 和 GET 字段 |
