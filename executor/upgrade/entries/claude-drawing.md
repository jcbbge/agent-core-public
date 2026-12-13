# Choose a procedural drawing technique · Claude 绘图

Choose one medium, one example and the smallest reference needed to answer the request. The original Chinese manual remains available in full. Use a supplied seed and dimensions when reproducibility matters.

- For ink wash, start with [the river scene](examples/moon_river.py). Consult [the brush implementation](lib/inkpaint.py) only for a question about strokes or pigment.
- For another medium, use [the style index](docs/STYLES.md) or [中文风格索引](docs/STYLES.zh.md), then open the matching example.
- Check [usage](docs/USAGE.md) and [requirements](requirements.txt) for an authorized rendering job. The supplied scripts depend on NumPy and Pillow. Check fonts for any labels. A text-only request ends with the technique and its source.
- For exact parameters or an unsupported style, consult the relevant section of [the original manual](references/manual.md). Paths in that archived manual are relative to the skill root. Preserve [attribution](UPSTREAM) and [the upstream license](LICENSE).

中文请求优先查阅中文索引。先选画材，再看相应的范例。仅需说明技法时，无需渲染。

Reading an example grants no permission to install dependencies or execute a script. Respect the host's rendering policy. Claim a render only after inspecting the actual image, its dimensions and visible defects.
