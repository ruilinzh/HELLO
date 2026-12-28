# 花序 · 红玫瑰行情

一道中等难度的 Visual Coding 行情看板题。编辑用五天模拟报价核对两地同规格批发价，辨别真实价差和单边缺报。

![两地报价、价差及逐日明细](evidence/desktop.png)

## 四部分

| 内容 | 入口 |
| --- | --- |
| 原始委托 | [REQUIREMENTS.md](REQUIREMENTS.md) |
| 输入素材 | [data/quotes.json](data/quotes.json) |
| 参考成品 | [index.html](index.html)、[样式](styles.css) 与 [四个原生模块](src/) |
| 验收标准 | [rubric.md](rubric.md) 和 [实测记录](evidence/acceptance.md) |

## 本地运行

解压 rose-market.zip 后进入 rose-market 文件夹，在该目录打开 PowerShell。使用 Python 3.12 和 Chrome 131 或更高版本。网页直接使用 ES 模块、CSS、SVG 和本地 JSON，免构建、免安装项目依赖。通过 HTTP 加载数据和模块。

```powershell
py -3.12 --version
py -3.12 -m http.server 8000 --bind 127.0.0.1
```

如果 py 启动器找不到 3.12，可直接指定已安装的解释器。本次 Windows 测试使用以下等效命令，端口可自选。

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m http.server 8000 --bind 127.0.0.1
```

在 Chrome 打开 [本地看板](http://127.0.0.1:8000/index.html)。在终端按 Ctrl+C 停止服务。安装好运行工具后全程可离线操作。

## 用一分钟复核周报

1. 找到 6 月 3 日斜纹。北市在 2 日和 4 日都有报价，3 日断线，南市连续。全期价差均值是 0.00。
2. 从 06/02 拖到 06/04，或用两个日期框选择同一区间。三行明细里有两根正柱，均值 1.50 元/扎。
3. 点 06/03。单日核对显示北市缺报、南市 13.00。可用前后箭头翻日，也可用 Tab 定位明细日期后按回车。
4. 把起止日期均设为 06/03，核对空均值，再点击重置。手机按相同步骤用日期框操作。

更多材料见 [创作过程](CREATION.md)、[来源清单](SOURCES.md) 和 [授权](LICENSE.txt)。
