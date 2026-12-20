/* Dependency-free responsive SVG chart renderer with hover tooltips */
(function () {
  function getTooltip() {
    let tip = document.querySelector(".chart-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "chart-tooltip";
      document.body.appendChild(tip);
    }
    return tip;
  }

  function showTip(e, html) {
    const tip = getTooltip();
    tip.innerHTML = html;
    tip.style.opacity = "1";
    tip.style.left = Math.min(window.innerWidth - 220, e.clientX + 14) + "px";
    tip.style.top = Math.max(12, e.clientY - 38) + "px";
  }

  function hideTip() {
    const tip = document.querySelector(".chart-tooltip");
    if (tip) tip.style.opacity = "0";
  }

  function createEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  /**
   * Render a crisp multi-series SVG line chart.
   * config = {
   *   labels: [...],
   *   xLabel: "Input size (n)",
   *   yLabel: "Time (ms)",
   *   series: [{ name, color, values: [...] }],
   *   unit: "ms"
   * }
   */
  window.renderLineChart = function (containerId, config) {
    const host = document.getElementById(containerId);
    if (!host) return;

    const W = 720;
    const H = 300;
    const pad = { top: 20, right: 24, bottom: 52, left: 66 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const allVals = config.series.flatMap((s) => s.values);
    const maxVal = Math.max(...allVals, 0.0001) * 1.12;
    const unit = config.unit !== undefined ? config.unit : "ms";

    const xOf = (i) =>
      config.labels.length === 1
        ? pad.left + plotW / 2
        : pad.left + (i / (config.labels.length - 1)) * plotW;
    const yOf = (v) => pad.top + plotH - (v / maxVal) * plotH;

    const svg = createEl("svg", {
      viewBox: `0 0 ${W} ${H}`,
      width: "100%",
      role: "img",
      "aria-label": config.xLabel + " vs " + config.yLabel,
      style: "display:block;max-height:320px;",
    });

    // Horizontal grid lines + Y ticks
    const ticks = 4;
    for (let t = 0; t <= ticks; t++) {
      const val = (maxVal / ticks) * t;
      const y = yOf(val);
      svg.appendChild(
        createEl("line", {
          x1: pad.left,
          x2: W - pad.right,
          y1: y,
          y2: y,
          stroke: "var(--border)",
          "stroke-dasharray": t === 0 ? "" : "4 4",
        })
      );
      const txt = createEl("text", {
        x: pad.left - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: "var(--text-muted)",
        "font-size": 11,
        "font-family": "var(--font-mono)",
      });
      txt.textContent = maxVal >= 100 ? Math.round(val).toString() : val.toFixed(maxVal < 1 ? 3 : 2);
      svg.appendChild(txt);
    }

    // X ticks
    config.labels.forEach((lbl, i) => {
      const x = xOf(i);
      const txt = createEl("text", {
        x,
        y: H - pad.bottom + 20,
        "text-anchor": "middle",
        fill: "var(--text-muted)",
        "font-size": 11,
        "font-family": "var(--font-mono)",
      });
      txt.textContent = lbl;
      svg.appendChild(txt);
    });

    // Axis labels
    const xTitle = createEl("text", {
      x: pad.left + plotW / 2,
      y: H - 10,
      "text-anchor": "middle",
      fill: "var(--text)",
      "font-size": 12,
      "font-weight": 700,
    });
    xTitle.textContent = config.xLabel;
    svg.appendChild(xTitle);

    const yTitle = createEl("text", {
      x: 16,
      y: pad.top + plotH / 2,
      "text-anchor": "middle",
      fill: "var(--text)",
      "font-size": 12,
      "font-weight": 700,
      transform: `rotate(-90 16 ${pad.top + plotH / 2})`,
    });
    yTitle.textContent = config.yLabel;
    svg.appendChild(yTitle);

    // Draw lines + points
    config.series.forEach((s) => {
      const pts = s.values.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
      svg.appendChild(
        createEl("polyline", {
          points: pts,
          fill: "none",
          stroke: s.color,
          "stroke-width": 2.8,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );

      s.values.forEach((v, i) => {
        const dot = createEl("circle", {
          cx: xOf(i),
          cy: yOf(v),
          r: 5,
          fill: s.color,
          stroke: "var(--bg-elev)",
          "stroke-width": 2,
          style: "cursor:pointer;",
        });
        dot.addEventListener("mousemove", (e) => {
          const valStr = Number.isInteger(v) ? v.toLocaleString() : v.toFixed(4);
          showTip(e, `${s.name}<br>${config.xLabel}: ${config.labels[i]}<br>Value: ${valStr} ${unit}`);
        });
        dot.addEventListener("mouseleave", hideTip);
        svg.appendChild(dot);
      });
    });

    host.innerHTML = "";
    host.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    config.series.forEach((s) => {
      const item = document.createElement("span");
      item.innerHTML = `<i class="legend-dot" style="background:${s.color}"></i>${s.name}`;
      legend.appendChild(item);
    });
    host.appendChild(legend);
  };

  /**
   * Render a crisp grouped SVG bar chart.
   */
  window.renderBarChart = function (containerId, config) {
    const host = document.getElementById(containerId);
    if (!host) return;

    const W = 720;
    const H = 290;
    const pad = { top: 20, right: 24, bottom: 52, left: 70 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const allVals = config.series.flatMap((s) => s.values);
    const maxVal = Math.max(...allVals, 1) * 1.15;
    const unit = config.unit !== undefined ? config.unit : "";

    const svg = createEl("svg", {
      viewBox: `0 0 ${W} ${H}`,
      width: "100%",
      role: "img",
      "aria-label": config.xLabel + " vs " + config.yLabel,
      style: "display:block;max-height:310px;",
    });

    for (let t = 0; t <= 4; t++) {
      const val = (maxVal / 4) * t;
      const y = pad.top + plotH - (val / maxVal) * plotH;
      svg.appendChild(
        createEl("line", {
          x1: pad.left,
          x2: W - pad.right,
          y1: y,
          y2: y,
          stroke: "var(--border)",
          "stroke-dasharray": t === 0 ? "" : "4 4",
        })
      );
      const txt = createEl("text", {
        x: pad.left - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: "var(--text-muted)",
        "font-size": 11,
        "font-family": "var(--font-mono)",
      });
      txt.textContent = maxVal >= 10 ? Math.round(val).toLocaleString() : val.toFixed(2);
      svg.appendChild(txt);
    }

    const groupW = plotW / config.labels.length;
    const barGap = 6;
    const usableW = Math.min(groupW * 0.72, 92);
    const barW = (usableW - barGap * (config.series.length - 1)) / config.series.length;

    config.labels.forEach((lbl, gi) => {
      const cx = pad.left + gi * groupW + groupW / 2;
      const startX = cx - usableW / 2;

      config.series.forEach((s, si) => {
        const v = s.values[gi];
        const h = Math.max(2, (v / maxVal) * plotH);
        const y = pad.top + plotH - h;
        const rect = createEl("rect", {
          x: startX + si * (barW + barGap),
          y,
          width: barW,
          height: h,
          rx: 5,
          fill: s.color,
          style: "cursor:pointer;",
        });
        rect.addEventListener("mousemove", (e) => {
          const valStr = Number.isInteger(v) ? v.toLocaleString() : v.toFixed(4);
          showTip(e, `${s.name}<br>${lbl}: ${valStr} ${unit}`);
        });
        rect.addEventListener("mouseleave", hideTip);
        svg.appendChild(rect);
      });

      const txt = createEl("text", {
        x: cx,
        y: H - pad.bottom + 20,
        "text-anchor": "middle",
        fill: "var(--text-muted)",
        "font-size": 11,
        "font-family": "var(--font-mono)",
      });
      txt.textContent = lbl;
      svg.appendChild(txt);
    });

    const xTitle = createEl("text", {
      x: pad.left + plotW / 2,
      y: H - 10,
      "text-anchor": "middle",
      fill: "var(--text)",
      "font-size": 12,
      "font-weight": 700,
    });
    xTitle.textContent = config.xLabel;
    svg.appendChild(xTitle);

    const yTitle = createEl("text", {
      x: 16,
      y: pad.top + plotH / 2,
      "text-anchor": "middle",
      fill: "var(--text)",
      "font-size": 12,
      "font-weight": 700,
      transform: `rotate(-90 16 ${pad.top + plotH / 2})`,
    });
    yTitle.textContent = config.yLabel;
    svg.appendChild(yTitle);

    host.innerHTML = "";
    host.appendChild(svg);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    config.series.forEach((s) => {
      const item = document.createElement("span");
      item.innerHTML = `<i class="legend-dot" style="background:${s.color}"></i>${s.name}`;
      legend.appendChild(item);
    });
    host.appendChild(legend);
  };
})();
