(function (global) {
  /* Locked region colours from the approved homepage spec (折線圖). */
  const REGION_STYLE = {
    KR: { color: "#E25B45", dashed: false },
    US: { color: "#F39357", dashed: false },
    HK: { color: "#FAC172", dashed: false },
    TW: { color: "#80D5C8", dashed: false },
    JP: { color: "#A8DC65", dashed: false },
    GB: { color: "#A8DC65", dashed: true },
    DE: { color: "#80D5C8", dashed: true }
  };

  const RING_R = 30;
  const RING_C = 2 * Math.PI * RING_R; /* 188.495...; layout-F used 188.5 */
  const RING_GAP = 6.5;

  function escapeXml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function regionStyle(code) {
    return REGION_STYLE[code] || { color: "#282927", dashed: false };
  }

  function renderRing(container, regions, total) {
    const svgNS = "http://www.w3.org/2000/svg";
    container.innerHTML = "";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    const track = document.createElementNS(svgNS, "circle");
    track.setAttribute("cx", "44");
    track.setAttribute("cy", "44");
    track.setAttribute("r", String(RING_R));
    track.setAttribute("fill", "none");
    track.setAttribute("stroke", "#f1eee8");
    track.setAttribute("stroke-width", "9");
    svg.appendChild(track);

    const items = Array.isArray(regions) ? regions.filter((r) => Number(r.count) > 0) : [];
    const sum = items.reduce((a, r) => a + Number(r.count), 0);
    if (sum > 0) {
      const usable = RING_C - (items.length > 1 ? RING_GAP * items.length : 0);
      let offset = 0;
      items.forEach((r) => {
        const len = usable * (Number(r.count) / sum);
        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", "44");
        circle.setAttribute("cy", "44");
        circle.setAttribute("r", String(RING_R));
        circle.setAttribute("fill", "none");
        circle.setAttribute("stroke", regionStyle(r.code).color);
        circle.setAttribute("stroke-width", "9");
        circle.setAttribute("stroke-dasharray", `${len} ${RING_C}`);
        circle.setAttribute("stroke-dashoffset", String(-offset));
        circle.setAttribute("transform", "rotate(-90 44 44)");
        svg.appendChild(circle);
        offset += len + (items.length > 1 ? RING_GAP : 0);
      });
    }
    container.appendChild(svg);
    const label = document.createElement("div");
    label.className = "ring-label";
    if (total != null && total !== "") label.textContent = String(total);
    container.appendChild(label);
  }

  /*
    Point-label convention taken from layout-F (do not invent a different rule):
    - Vertical scale is integers from 0 to the series maximum.
    - Do not label zero-value points on the baseline.
    - For each week, each distinct non-zero value gets one label.
    - If exactly one series sits at that point, the label uses that series colour;
      if several series share the point, the label uses #282927.
    - Label sits 9px above the point. First week is start-anchored (x + 7),
      last week is end-anchored (x - 7), middle weeks are centred.
  */
  function renderTrend(svg, data) {
    const weeks = (data && data.weeks) || [];
    const series = (data && data.series) || [];
    /* Homepage one-screen chart stays 328×110. vbY shifts that same window
       up so the highest point label is inside the viewport. */
    const vbW = 328;
    const vbH = 110;
    const x0 = 24;
    const x1 = 300;
    const y0 = 14;
    const y1 = 84;
    const xLabelY = 102;
    const font = "Nunito, 源泉圓體, sans-serif";
    /* Point labels use an alphabetic baseline 9px above the dot. Nunito 700
       digits at font-size 10 rise about 7.2px above that baseline, so a dot
       on the top gridline (y0) paints ink above y=0. The SVG viewport clips
       at the viewBox, which cut the peak label on phone, iPad, and desktop.
       8px covers that rise plus hinting; 2px keeps the antialiased edge
       inside. The room comes from the empty band under the week labels
       (their ink ends near y=102; the box ends at 110). Line positions,
       the 9px gap, and the outer 328×110 size stay as they are. */
    const vbY = Math.min(0, (y0 - 9) - 8 - 2);

    const values = [];
    series.forEach((s) => (s.points || []).forEach((n) => values.push(Number(n))));
    const hasData = weeks.length > 0 && series.length > 0;
    const maxVal = hasData ? Math.max(0, ...values) : 0;
    const yMax = Math.max(maxVal, 0);

    const yAt = (v) => {
      if (yMax <= 0) return y1;
      return y1 - (Number(v) / yMax) * (y1 - y0);
    };
    const xAt = (i, n) => {
      if (n <= 1) return x0;
      return x0 + (i / (n - 1)) * (x1 - x0);
    };

    const parts = [];
    if (hasData && yMax >= 0) {
      const ticks = [];
      for (let v = 0; v <= yMax; v += 1) ticks.push(v);
      ticks.forEach((v) => {
        const y = yAt(v);
        parts.push(`<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="#f1eee8" stroke-width="1"/>`);
        parts.push(`<text x="17" y="${y.toFixed(1)}" text-anchor="end" dominant-baseline="central" font-size="10" font-weight="700" fill="#878177" font-family="${font}">${v}</text>`);
      });
      weeks.forEach((label, i) => {
        const x = xAt(i, weeks.length);
        let anchor = "middle";
        if (i === 0) anchor = "start";
        if (i === weeks.length - 1) anchor = "end";
        parts.push(`<text x="${x.toFixed(1)}" y="${xLabelY}" text-anchor="${anchor}" font-size="10" fill="#878177" font-family="${font}">${escapeXml(label)}</text>`);
      });

      /* Draw lower series first so the later / higher-contrast lines sit on top; KR last if present. */
      const order = series.slice();
      series.forEach((s, idx) => { s.__i = idx; });
      order.sort((a, b) => {
        const ra = a.code === "KR" ? 1 : 0;
        const rb = b.code === "KR" ? 1 : 0;
        return ra - rb || a.__i - b.__i;
      });

      order.forEach((s) => {
        const style = regionStyle(s.code);
        const pts = (s.points || []).map((v, i) => `${xAt(i, weeks.length).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
        const dash = style.dashed ? ' stroke-dasharray="4 3"' : "";
        parts.push(`<polyline points="${pts}" fill="none" stroke="${style.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${dash}/>`);
      });
      order.forEach((s) => {
        const style = regionStyle(s.code);
        (s.points || []).forEach((v, i) => {
          const x = xAt(i, weeks.length);
          const y = yAt(v);
          parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#fff" stroke="${style.color}" stroke-width="2"/>`);
        });
      });

      const byCell = new Map();
      series.forEach((s) => {
        (s.points || []).forEach((v, i) => {
          const n = Number(v);
          if (!n) return;
          const key = `${i}:${n}`;
          if (!byCell.has(key)) byCell.set(key, []);
          byCell.get(key).push(s);
        });
      });
      byCell.forEach((list, key) => {
        const [iStr, vStr] = key.split(":");
        const i = Number(iStr);
        const v = Number(vStr);
        const x = xAt(i, weeks.length);
        const y = yAt(v);
        let anchor = "middle";
        let tx = x;
        if (i === 0) { anchor = "start"; tx = x + 7; }
        if (i === weeks.length - 1) { anchor = "end"; tx = x - 7; }
        const fill = list.length === 1 ? regionStyle(list[0].code).color : "#282927";
        parts.push(`<text x="${tx.toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-weight="700" fill="${fill}" font-family="${font}">${v}</text>`);
      });
    }

    svg.setAttribute("viewBox", `0 ${vbY} ${vbW} ${vbH}`);
    svg.setAttribute("role", "img");
    svg.innerHTML = parts.join("");
  }

  function renderTrendLegend(el, series) {
    el.innerHTML = "";
    (series || []).forEach((s) => {
      const style = regionStyle(s.code);
      const span = document.createElement("span");
      const i = document.createElement("i");
      if (style.dashed) {
        i.className = "dash";
        i.style.borderTopColor = style.color;
      } else {
        i.style.background = style.color;
      }
      span.appendChild(i);
      span.appendChild(document.createTextNode(s.label || s.code));
      el.appendChild(span);
    });
  }

  global.WorkspaceCharts = { REGION_STYLE, regionStyle, renderRing, renderTrend, renderTrendLegend };
})(window);
