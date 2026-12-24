(function () {
  "use strict";

  const templates = [
    { id: "clock", name: "relógio & linha do tempo", blurb: "um ano em volta do sol", count: 3, headline: "O fim de 2026", caption: "O fim de 2026" },
    { id: "cutouts", name: "recortes cruzados", blurb: "uma ou duas fotos, formas vazadas", count: 1 },
    { id: "polaroids", name: "polaroids coloridas", blurb: "memórias fora da moldura", count: 3 },
    { id: "puzzle", name: "quebra-cabeça", blurb: "uma foto, peças soltas", count: 1 },
    { id: "stamps", name: "grade de selos", blurb: "nove janelinhas", count: 1, headline: "coleção de selos" },
    { id: "editorial", name: "editorial numerado", blurb: "recortes em movimento", count: 3 },
    { id: "highlight", name: "selo destacado", blurb: "preto e branco + cor", count: 3, headline: "#VERÃO", caption: "uma lembrança distante do mar" },
    { id: "artspace", name: "mosaico artístico", blurb: "uma composição assimétrica", count: 1 },
    { id: "heart", name: "mosaico coração", blurb: "quinze fotos em forma de afeto", count: 1 },
    { id: "free", name: "livre", blurb: "a sua tela em branco", count: 3 }
  ];

  function drawStampPath(ctx, x, y, w, h, teethX, teethY) {
    teethX = teethX || 11;
    teethY = teethY || 8;
    const rx = w / teethX / 2, ry = h / teethY / 2;

    ctx.beginPath();
    ctx.moveTo(x, y);

    for (let i = 0; i < teethX; i++) {
      const cx = x + rx + i * rx * 2;
      ctx.arc(cx, y, rx, Math.PI, 0, true);
    }

    ctx.lineTo(x + w, y);

    for (let i = 0; i < teethY; i++) {
      const cy = y + ry + i * ry * 2;
      ctx.arc(x + w, cy, ry, -Math.PI / 2, Math.PI / 2, true);
    }

    ctx.lineTo(x + w, y + h);

    for (let i = teethX - 1; i >= 0; i--) {
      const cx = x + rx + i * rx * 2;
      ctx.arc(cx, y + h, rx, 0, Math.PI, true);
    }

    ctx.lineTo(x, y + h);

    for (let i = teethY - 1; i >= 0; i--) {
      const cy = y + ry + i * ry * 2;
      ctx.arc(x, cy, ry, Math.PI / 2, -Math.PI / 2, true);
    }

    ctx.closePath();
  }

  function drawStarPath(ctx, cx, cy, r) {
    ctx.beginPath();

    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? r : r * .42;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.closePath();
  }

  function drawHeartPath(ctx, cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * .48);

    ctx.bezierCurveTo(
      cx - size * .08, cy + size * .34,
      cx - size * .52, cy + size * .12,
      cx - size * .52, cy - size * .12
    );

    ctx.bezierCurveTo(
      cx - size * .52, cy - size * .38,
      cx - size * .18, cy - size * .48,
      cx, cy - size * .18
    );

    ctx.bezierCurveTo(
      cx + size * .18, cy - size * .48,
      cx + size * .52, cy - size * .38,
      cx + size * .52, cy - size * .12
    );

    ctx.bezierCurveTo(
      cx + size * .52, cy + size * .12,
      cx + size * .08, cy + size * .34,
      cx, cy + size * .48
    );

    ctx.closePath();
  }

  // =========================================================
  // QUEBRA-CABEÇA — CAMINHO DAS PEÇAS
  // =========================================================

  function drawPuzzlePiecePath(ctx, x, y, w, h, tabs) {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;

    const nw = w * 0.08;
    const nh = h * 0.08;

    const tw = w * 0.19;
    const th = h * 0.19;

    ctx.beginPath();
    ctx.moveTo(x, y);

    // TOPO
    if (!tabs.top) {
      ctx.lineTo(x + w, y);
    } else {
      const s = tabs.top;

      ctx.lineTo(cx - nw, y);

      ctx.bezierCurveTo(
        cx - nw * 1.1, y - th * 0.35 * s,
        cx - tw * 1.15, y - th * 0.45 * s,
        cx - tw * 1.15, y - th * 0.85 * s
      );

      ctx.bezierCurveTo(
        cx - tw * 1.15, y - th * 1.35 * s,
        cx + tw * 1.15, y - th * 1.35 * s,
        cx + tw * 1.15, y - th * 0.85 * s
      );

      ctx.bezierCurveTo(
        cx + tw * 1.15, y - th * 0.45 * s,
        cx + nw * 1.1, y - th * 0.35 * s,
        cx + nw, y
      );

      ctx.lineTo(x + w, y);
    }

    // DIREITA
    if (!tabs.right) {
      ctx.lineTo(x + w, y + h);
    } else {
      const s = tabs.right;

      ctx.lineTo(x + w, cy - nh);

      ctx.bezierCurveTo(
        x + w + tw * 0.35 * s, cy - nh * 1.1,
        x + w + tw * 0.45 * s, cy - tw * 1.15,
        x + w + tw * 0.85 * s, cy - tw * 1.15
      );

      ctx.bezierCurveTo(
        x + w + tw * 1.35 * s, cy - tw * 1.15,
        x + w + tw * 1.35 * s, cy + tw * 1.15,
        x + w + tw * 0.85 * s, cy + tw * 1.15
      );

      ctx.bezierCurveTo(
        x + w + tw * 0.45 * s, cy + tw * 1.15,
        x + w + tw * 0.35 * s, cy + nh * 1.1,
        x + w, cy + nh
      );

      ctx.lineTo(x + w, y + h);
    }

    // BASE
    if (!tabs.bottom) {
      ctx.lineTo(x, y + h);
    } else {
      const s = tabs.bottom;

      ctx.lineTo(cx + nw, y + h);

      ctx.bezierCurveTo(
        cx + nw * 1.1, y + h + th * 0.35 * s,
        cx + tw * 1.15, y + h + th * 0.45 * s,
        cx + tw * 1.15, y + h + th * 0.85 * s
      );

      ctx.bezierCurveTo(
        cx + tw * 1.15, y + h + th * 1.35 * s,
        cx - tw * 1.15, y + h + th * 1.35 * s,
        cx - tw * 1.15, y + h + th * 0.85 * s
      );

      ctx.bezierCurveTo(
        cx - tw * 1.15, y + h + th * 0.45 * s,
        cx - nw * 1.1, y + h + th * 0.35 * s,
        cx - nw, y + h
      );

      ctx.lineTo(x, y + h);
    }

    // ESQUERDA
    if (!tabs.left) {
      ctx.lineTo(x, y);
    } else {
      const s = tabs.left;

      ctx.lineTo(x, cy + nh);

      ctx.bezierCurveTo(
        x - tw * 0.35 * s, cy + nh * 1.1,
        x - tw * 0.45 * s, cy + tw * 1.15,
        x - tw * 0.85 * s, cy + tw * 1.15
      );

      ctx.bezierCurveTo(
        x - tw * 1.35 * s, cy + tw * 1.15,
        x - tw * 1.35 * s, cy - tw * 1.15,
        x - tw * 0.85 * s, cy - tw * 1.15
      );

      ctx.bezierCurveTo(
        x - tw * 0.45 * s, cy - tw * 1.15,
        x - tw * 0.35 * s, cy - nh * 1.1,
        x, cy - nh
      );

      ctx.lineTo(x, y);
    }

    ctx.closePath();
  }

  function getPuzzleTabs(col, row, cols, rows) {
    const hTab = (c, r) => (
      (c + r) % 2 === 0 ? 1 : -1
    );

    const vTab = (c, r) => (
      (c * 2 + r) % 2 === 0 ? 1 : -1
    );

    return {
      top: row === 0 ? 0 : -hTab(col, row - 1),
      right: col === cols - 1 ? 0 : vTab(col, row),
      bottom: row === rows - 1 ? 0 : hTab(col, row),
      left: col === 0 ? 0 : -vTab(col - 1, row)
    };
  }

  function fillBackground(ctx, w, h, color) {
    ctx.fillStyle = color || "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }

  function label(ctx, value, x, y, size, opts) {
    opts = opts || {};

    ctx.save();

    ctx.font = `${opts.italic ? "italic " : ""}${opts.weight || "normal"} ${size}px ${opts.font || "Arial, sans-serif"}`;
    ctx.textAlign = opts.align || "left";
    ctx.textBaseline = opts.baseline || "alphabetic";
    ctx.fillStyle = opts.color || "#111111";

    ctx.fillText(value, x, y);

    ctx.restore();
  }

  // =========================================================
  // TEMPLATE 1 — RELÓGIO & LINHA DO TEMPO
  // =========================================================

  function drawClock(ctx, api) {
    fillBackground(ctx, 3240, 1350, api.backgroundColor || "#FFFFFF");

    const monthPositions = [
      ["Janeiro", 540, 325, 54],
      ["Fev.", 720, 365, 24],
      ["Março", 860, 530, 54],
      ["Abril", 925, 635, 54],
      ["Maio", 905, 850, 24],
      ["Junho", 755, 890, 54],
      ["Julho", 675, 1025, 28],
      ["Ago.", 225, 880, 24],
      ["Setembro", 290, 755, 54],
      ["Outubro", 195, 635, 54],
      ["Nov.", 110, 505, 24],
      ["Dezembro", 355, 435, 54]
    ];

    monthPositions.forEach((item) => {
      label(ctx, item[0], item[1], item[2], item[3], {
        align: "center",
        baseline: "middle"
      });
    });

    [
      [148, 480, 168, 112],
      [702, 388, 168, 112],
      [742, 690, 190, 152],
      [458, 925, 158, 122],
      [268, 832, 165, 112]
    ].forEach((r, i) => {
      api.photo(i, r[0], r[1], r[2], r[3]);
    });

    ctx.beginPath();
    ctx.moveTo(535, 695);
    ctx.lineTo(788, 580);
    ctx.moveTo(535, 695);
    ctx.lineTo(572, 912);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(535, 695);
    ctx.lineTo(230, 560);
    ctx.strokeStyle = api.accentColor || "#C8232C";
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(535, 695, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#111111";
    ctx.fill();

    const mural = [
      [1162, 318, 158, 290, 1162, 636, "Jan."],
      [1465, 235, 255, 202, 1465, 465, "Fev."],
      [1395, 568, 232, 188, 1510, 785, "Mar."],
      [1718, 648, 210, 195, 1718, 632, "Abr."],
      [1918, 175, 168, 278, 2030, 480, "Maio"],
      [2072, 505, 175, 295, 2072, 828, "Jun."],
      [2252, 250, 210, 170, 2252, 448, "Jul."],
      [2365, 648, 215, 182, 2365, 858, "Ago."],
      [2528, 392, 185, 188, 2620, 608, "Set."],
      [2652, 865, 200, 325, 2810, 848, "Out."],
      [2728, 188, 215, 188, 2895, 405, "Nov."],
      [2980, 465, 185, 155, 3072, 648, "Dez."]
    ];

    mural.forEach((item, i) => {
      api.photo(i + 5, item[0], item[1], item[2], item[3]);
      label(ctx, item[6], item[4], item[5], 27);
    });

    api.text(
      api.caption ?? "O fim de 2026",
      3035, 1055, 30,
      { font: "sans", fill: "#111111" }
    );
  }

  // =========================================================
  // TEMPLATE 2 — RECORTES CRUZADOS
  // =========================================================

  function drawCutouts(ctx, api) {
    fillBackground(ctx, 1080, 1350, api.backgroundColor || "#FFFFFF");

    const color = api.cutoutColor || "#E2D4F0";
    const hasFirstPhoto = typeof api.hasPhoto === "function" && api.hasPhoto(0);
    const hasSecondPhoto = typeof api.hasPhoto === "function" && api.hasPhoto(1);
    const useColor = api.cutoutColorMode || !hasFirstPhoto || !hasSecondPhoto;

    const points = [
      [140, 145], [350, 145], [560, 145], [770, 145], [970, 150],
      [230, 310], [450, 310], [670, 315], [890, 320],
      [130, 520], [350, 520], [570, 520], [790, 520], [980, 520]
    ];

    const scale = api.decorScale || 1;

    function drawShape(cx, cy, size, slot, fill) {
      ctx.save();
      ctx.globalAlpha = api.decorOpacity;

      if (api.shape === "heart") {
        drawHeartPath(ctx, cx, cy, size);
      } else if (api.shape === "stamp") {
        drawStampPath(
          ctx,
          cx - size / 2,
          cy - size / 2,
          size,
          size
        );
      } else {
        drawStarPath(ctx, cx, cy, size / 2);
      }

      if (fill) {
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        ctx.clip();
        api.photo(slot, cx - size / 2, cy - size / 2, size, size);
      }
      ctx.restore();
    }

    if (useColor) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1080, 675);
      api.photo(0, 0, 675, 1080, 675);
    } else {
      api.photo(0, 0, 0, 1080, 675);
      api.photo(1, 0, 675, 1080, 675);
    }

    points.forEach((point, i) => {
      const size = (i % 3 === 0 ? 94 : 76) * scale;

      drawShape(point[0], point[1], size, useColor ? 0 : 1, false);
      drawShape(point[0], point[1] + 675, size, 0, useColor);
    });
  }

  // =========================================================
  // TEMPLATE 3 — POLAROIDS COLORIDAS
  // =========================================================

  function drawPolaroids(ctx, api) {
    fillBackground(ctx, 3240, 1350, api.backgroundColor || "#FFFFFF");

    [
      [150, "#4374C8"],
      [905, "#F39C24"],
      [1660, "#B558C9"],
      [2415, "#38B2AC"]
    ].forEach((frame, i) => {
      ctx.save();

      const shadowStrength = api.shadowStrength ?? .65;
      ctx.shadowColor = `rgba(0,0,0,${.16 * shadowStrength})`;
      ctx.shadowBlur = 22 * shadowStrength;
      ctx.shadowOffsetY = 9 * shadowStrength;

      ctx.fillStyle = api.accentColor || frame[1];
      ctx.fillRect(frame[0], 162, 670, 1050);

      ctx.restore();

      api.photo(i, frame[0] + 46, 208, 578, 805);
    });
  }

  // =========================================================
  // TEMPLATE 4 — QUEBRA-CABEÇA
  // =========================================================

  function drawPuzzle(ctx, api) {
    fillBackground(ctx, 1080, 1350, api.backgroundColor || "#FFFFFF");

    const cols = 7;
    const rows = 4;

    const baseTop = 640;
    const baseH = 710;

    const cw = 1080 / cols;
    const ch = baseH / rows;

    const missingKeys = new Set([
      "3,0",
      "2,1", "3,1", "4,1",
      "1,2", "2,2", "3,2", "4,2",
      "2,3", "3,3"
    ]);

    // FOTO INFERIOR E PEÇAS AUSENTES
    ctx.save();

    ctx.beginPath();
    ctx.rect(0, baseTop, 1080, baseH);
    ctx.clip();

    api.photo(0, 0, baseTop, 1080, baseH);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!missingKeys.has(`${c},${r}`)) continue;

        drawPuzzlePiecePath(
          ctx,
          c * cw,
          baseTop + r * ch,
          cw,
          ch,
          getPuzzleTabs(c, r, cols, rows)
        );

        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }
    }

    // LINHAS DE DIVISÃO
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        drawPuzzlePiecePath(
          ctx,
          c * cw,
          baseTop + r * ch,
          cw,
          ch,
          getPuzzleTabs(c, r, cols, rows)
        );

        ctx.stroke();
      }
    }

    ctx.restore();

    // BLOCO SUPERIOR DE PEÇAS REUNIDAS
    const crop = api.photoFrameCrop(
      0,
      1080,
      baseH,
      1080 / baseH
    );

    const scaleTop = 0.86;

    const pw = cw * scaleTop;
    const ph = ch * scaleTop;

    const clusterOffsetX = 1080 * 0.5 - (3.5 * pw);
    const clusterOffsetY = 48;

    const pad = 0.35;

    const centerCluster = [
      [3, 0],
      [2, 1], [3, 1], [4, 1],
      [2, 2], [3, 2], [4, 2]
    ];

    centerCluster.forEach(([c, r]) => {
      const px = clusterOffsetX + c * pw;
      const py = clusterOffsetY + r * ph;

      ctx.save();

      drawPuzzlePiecePath(
        ctx,
        px,
        py,
        pw,
        ph,
        getPuzzleTabs(c, r, cols, rows)
      );

      ctx.clip();

      api.photoFragment(
        0,
        crop.x + (crop.w * (c - pad)) / cols,
        crop.y + (crop.h * (r - pad)) / rows,
        (crop.w * (1 + pad * 2)) / cols,
        (crop.h * (1 + pad * 2)) / rows,
        px - pw * pad,
        py - ph * pad,
        pw * (1 + pad * 2),
        ph * (1 + pad * 2)
      );

      ctx.restore();
    });

    // PEÇAS SOLTAS
    const loosePieces = [
      { c: 1, r: 1, x: 115, y: 75, ang: -10 },
      { c: 1, r: 2, x: 25, y: 255, ang: 4 },
      { c: 2, r: 3, x: 95, y: 425, ang: -14 },
      { c: 5, r: 1, x: 825, y: 145, ang: 8 },
      { c: 3, r: 3, x: 785, y: 415, ang: 16 }
    ];

    loosePieces.forEach((lp) => {
      ctx.save();

      ctx.translate(
        lp.x + pw * 0.5,
        lp.y + ph * 0.5
      );

      ctx.rotate((lp.ang * Math.PI) / 180);

      drawPuzzlePiecePath(
        ctx,
        -pw * 0.5,
        -ph * 0.5,
        pw,
        ph,
        getPuzzleTabs(lp.c, lp.r, cols, rows)
      );

      ctx.clip();

      api.photoFragment(
        0,
        crop.x + (crop.w * (lp.c - pad)) / cols,
        crop.y + (crop.h * (lp.r - pad)) / rows,
        (crop.w * (1 + pad * 2)) / cols,
        (crop.h * (1 + pad * 2)) / rows,
        -pw * (0.5 + pad),
        -ph * (0.5 + pad),
        pw * (1 + pad * 2),
        ph * (1 + pad * 2)
      );

      ctx.restore();
    });
  }

  // =========================================================
  // TEMPLATE 5 — GRADE DE SELOS
  // =========================================================

  function drawStamps(ctx, api) {
    fillBackground(ctx, 1080, 1350, api.backgroundColor || "#F6F5F0");

    api.text(
      api.headline ?? "coleção de selos",
      62, 215, 34,
      { font: "sans", fill: "#222222" }
    );

    const x0 = 62;
    const y0 = 255;
    const w = 296;
    const h = 264;
    const gapX = 34;
    const gapY = 52;

    for (let i = 0; i < 9; i++) {
      const x = x0 + (i % 3) * (w + gapX);
      const y = y0 + Math.floor(i / 3) * (h + gapY);

      ctx.save();

      drawStampPath(ctx, x, y, w, h);
      ctx.clip();

      api.photo(i, x, y, w, h);

      ctx.restore();

      label(
        ctx,
        String(i + 1).padStart(2, "0"),
        x + w,
        y + 288,
        20,
        {
          font: "monospace",
          align: "right",
          color: "#777777"
        }
      );
    }
  }

  // =========================================================
  // TEMPLATE 6 — EDITORIAL NUMERADO
  // =========================================================

  function drawEditorial(ctx, api) {
    fillBackground(ctx, 3240, 1350, api.backgroundColor || "#FFFFFF");

    [
      [205, 255, 725, 730, 205, 1020, "(01)", "left"],
      [1005, 255, 465, 345, 1470, 235, "(02)", "right"],
      [1005, 640, 465, 345, 1005, 1020, "(03)", "left"],
      [1545, 255, 505, 785, 1545, 1075, "(04)", "left"],
      [2125, 255, 270, 730, 0, 0, "", "left"],
      [2440, 255, 595, 345, 3035, 235, "(05)", "right"],
      [2440, 640, 595, 345, 2440, 1020, "(06)", "left"]
    ].forEach((s, i) => {
      api.photo(i, s[0], s[1], s[2], s[3]);

      if (s[6]) {
        label(ctx, s[6], s[4], s[5], 22, {
          font: "Courier New, monospace",
          align: s[7],
          color: "#444444"
        });
      }
    });
  }

  // =========================================================
  // TEMPLATE 7 — SELO DESTACADO
  // =========================================================

  function drawHighlight(ctx, api) {
    fillBackground(ctx, 3240, 1350, api.backgroundColor || "#FFFFFF");

    const defaults = [
      { x: 86, y: 270, align: "right", tx: 1015, ty1: 472, ty2: 512 },
      { x: 1452, y: 230, align: "center", tx: 1620, ty1: 195, ty2: 545 },
      { x: 2818, y: 270, align: "left", tx: 2215, ty1: 278, ty2: 318 }
    ];

    for (let i = 0; i < 3; i++) {
      const baseX = i * 1080;
      const stamp = defaults[i];

      api.photo(i, baseX, 620, 1080, 565);

      drawStampPath(
        ctx,
        baseX + (i === 0 ? 86 : i === 1 ? 372 : 658),
        i === 0 ? 742 : i === 1 ? 795 : 730,
        335,
        270,
        11,
        8
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.fill();

      const crop = api.photoFrameCrop(i, 1080, 565, 335 / 270);

      ctx.save();

      drawStampPath(
        ctx,
        stamp.x,
        stamp.y,
        335,
        270,
        11,
        8
      );

      ctx.clip();

      api.photoFragment(
        i,
        crop.x,
        crop.y,
        crop.w,
        crop.h,
        stamp.x,
        stamp.y,
        335,
        270,
        { filter: "grayscale(100%) contrast(115%)" }
      );

      ctx.restore();

      api.text(
        api.headline ?? "#VERÃO",
        stamp.tx,
        stamp.ty1,
        26,
        {
          font: "sans",
          weight: "bold",
          align: stamp.align,
          fill: "#111111"
        }
      );

      api.text(
        api.caption ?? "uma lembrança distante do mar",
        stamp.tx,
        stamp.ty2,
        20,
        {
          font: "sans",
          align: stamp.align,
          fill: "#333333"
        }
      );
    }
  }

  // =========================================================
  // TEMPLATE 8 — MOSAICO ARTSPACE
  // =========================================================

  function drawArtspace(ctx, api) {
    fillBackground(ctx, 1080, 1350, api.backgroundColor || "#FFFFFF");

    [
      [222, 248, 382, 215],
      [622, 132, 280, 331],
      [156, 480, 185, 266],
      [358, 480, 388, 416],
      [764, 480, 156, 236],
      [78, 764, 263, 132],
      [764, 734, 204, 162],
      [212, 914, 292, 284],
      [522, 914, 368, 212]
    ].forEach((r, i) => {
      api.photo(i, r[0], r[1], r[2], r[3]);
    });

    label(
      ctx,
      "Artspace",
      888,
      1165,
      45,
      {
        font: "'Instrument Serif', Georgia, serif",
        weight: "bold",
        italic: true,
        align: "right"
      }
    );
  }

  // =========================================================
  // TEMPLATE 9 — MOSAICO CORAÇÃO
  // =========================================================

  function drawHeart(ctx, api) {
    fillBackground(ctx, 1080, 1350, "#FFFFFF");

    [
      [184, 295, 126, 126],
      [338, 295, 126, 126],
      [622, 295, 282, 282],
      [38, 438, 126, 126],
      [184, 438, 280, 280],
      [482, 452, 122, 126],
      [922, 452, 122, 126],
      [38, 592, 126, 126],
      [482, 592, 122, 126],
      [622, 592, 282, 282],
      [922, 592, 122, 126],
      [184, 734, 126, 126],
      [326, 734, 278, 278],
      [622, 890, 124, 124],
      [482, 1030, 122, 126]
    ].forEach((r, i) => {
      api.photo(i, r[0], r[1], r[2], r[3]);
    });
  }

  // =========================================================
  // TEMPLATE 10 — LIVRE
  // =========================================================

  function drawFree(ctx, api) {
    fillBackground(
      ctx,
      api.width,
      api.height,
      api.background || "#FFFFFF"
    );

    for (let i = 0; i < api.count; i++) {
      const x = i * 1080;

      api.photo(
        i,
        x + 58,
        58,
        964,
        api.height - 116
      );

      label(
        ctx,
        String(i + 1).padStart(2, "0"),
        x + 74,
        api.height - 74,
        16,
        {
          font: "monospace",
          weight: "bold"
        }
      );

      if (i === 0 && api.headline !== "") {
        api.text(api.headline, x + 76, 112, 35);
      }
    }
  }

  // =========================================================
  // RENDERIZAÇÃO DOS TEMPLATES
  // =========================================================

  function draw(ctx, templateId, api) {
    if (templateId === "clock") return drawClock(ctx, api);
    if (templateId === "cutouts") return drawCutouts(ctx, api);
    if (templateId === "polaroids") return drawPolaroids(ctx, api);
    if (templateId === "puzzle") return drawPuzzle(ctx, api);
    if (templateId === "stamps") return drawStamps(ctx, api);
    if (templateId === "editorial") return drawEditorial(ctx, api);
    if (templateId === "highlight") return drawHighlight(ctx, api);
    if (templateId === "artspace") return drawArtspace(ctx, api);
    if (templateId === "heart") return drawHeart(ctx, api);

    return drawFree(ctx, api);
  }

  // =========================================================
  // PRÉVIA DOS TEMPLATES
  // =========================================================

  function preview(canvas, templateId) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const fills = [
      "#e9d9d1",
      "#c8ded8",
      "#f0c7d5",
      "#d8cff0",
      "#ecd9aa",
      "#b8d5e6",
      "#e7c1a5",
      "#dfd2c8",
      "#d8c3d9"
    ];

    ctx.fillStyle = templateId === "stamps" ? "#f6f5f0" : "#fff";
    ctx.fillRect(0, 0, w, h);

    function block(x, y, bw, bh, i) {
      ctx.fillStyle = fills[i % fills.length];
      ctx.fillRect(x, y, bw, bh);
    }

    function scaledBlocks(rects, sourceW) {
      rects.forEach((r, i) => {
        block(
          r[0] * w / sourceW,
          r[1] * h / 1350,
          r[2] * w / sourceW,
          r[3] * h / 1350,
          i
        );
      });
    }

    if (templateId === "clock") {
      const slots = [
        [148, 480, 168, 112],
        [702, 388, 168, 112],
        [742, 690, 190, 152],
        [458, 925, 158, 122],
        [268, 832, 165, 112],
        [1162, 318, 158, 290],
        [1465, 235, 255, 202],
        [1395, 568, 232, 188],
        [1718, 648, 210, 195],
        [1918, 175, 168, 278],
        [2072, 505, 175, 295],
        [2252, 250, 210, 170],
        [2365, 648, 215, 182],
        [2528, 392, 185, 188],
        [2652, 865, 200, 325],
        [2728, 188, 215, 188],
        [2980, 465, 185, 155]
      ];

      scaledBlocks(slots, 3240);

      ctx.strokeStyle = "#171717";
      ctx.lineWidth = 1;
      ctx.beginPath();

      ctx.moveTo(535 * w / 3240, 695 * h / 1350);
      ctx.lineTo(788 * w / 3240, 580 * h / 1350);

      ctx.moveTo(535 * w / 3240, 695 * h / 1350);
      ctx.lineTo(572 * w / 3240, 912 * h / 1350);

      ctx.stroke();

    } else if (templateId === "cutouts") {
      block(0, 0, w, h / 2, 1);
      block(0, h / 2, w, h / 2, 2);

      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#fff";

        ctx.beginPath();
        ctx.arc(w * (.13 + i * .18), h * .28, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(w * (.13 + i * .18), h * .74, 4, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (templateId === "polaroids") {
      [
        [150, "#4374C8"],
        [905, "#F39C24"],
        [1660, "#B558C9"],
        [2415, "#38B2AC"]
      ].forEach((f) => {
        const x = f[0] * w / 3240;
        const y = 162 * h / 1350;
        const fw = 670 * w / 3240;
        const fh = 1050 * h / 1350;

        ctx.fillStyle = f[1];
        ctx.fillRect(x, y, fw, fh);

        ctx.fillStyle = "#fff";

        ctx.fillRect(
          x + 46 * w / 3240,
          y + 46 * h / 1350,
          578 * w / 3240,
          805 * h / 1350
        );
      });

    } else if (templateId === "puzzle") {
      const scale = Math.min(w / 1080, h / 1350);
      const offsetX = (w - 1080 * scale) / 2;

      ctx.save();
      ctx.translate(offsetX, 0);
      ctx.scale(scale, scale);

      ctx.fillStyle = fills[1];
      ctx.fillRect(0, 640, 1080, 710);

      const cols = 7;
      const rows = 4;
      const cw = 1080 / cols;
      const ch = 710 / rows;

      const missingKeys = new Set([
        "3,0",
        "2,1", "3,1", "4,1",
        "1,2", "2,2", "3,2", "4,2",
        "2,3", "3,3"
      ]);

      // Buracos da composição
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (!missingKeys.has(`${col},${row}`)) continue;

          drawPuzzlePiecePath(
            ctx,
            col * cw,
            640 + row * ch,
            cw,
            ch,
            getPuzzleTabs(col, row, cols, rows)
          );

          ctx.fillStyle = "#fff";
          ctx.fill();
        }
      }

      // Linhas das peças
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          drawPuzzlePiecePath(
            ctx,
            col * cw,
            640 + row * ch,
            cw,
            ch,
            getPuzzleTabs(col, row, cols, rows)
          );

          ctx.stroke();
        }
      }

      // Bloco superior
      const scaleTop = 0.86;
      const pw = cw * scaleTop;
      const ph = ch * scaleTop;

      const clusterOffsetX = 1080 * 0.5 - (3.5 * pw);
      const clusterOffsetY = 48;

      const centerCluster = [
        [3, 0],
        [2, 1], [3, 1], [4, 1],
        [2, 2], [3, 2], [4, 2]
      ];

      centerCluster.forEach(([col, row], i) => {
        const x = clusterOffsetX + col * pw;
        const y = clusterOffsetY + row * ph;

        drawPuzzlePiecePath(
          ctx,
          x,
          y,
          pw,
          ph,
          getPuzzleTabs(col, row, cols, rows)
        );

        ctx.fillStyle = fills[i % fills.length];
        ctx.fill();

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Peças soltas
      [
        { x: 115, y: 75, ang: -10 },
        { x: 25, y: 255, ang: 4 },
        { x: 95, y: 425, ang: -14 },
        { x: 825, y: 145, ang: 8 },
        { x: 785, y: 415, ang: 16 }
      ].forEach((lp, i) => {
        ctx.save();

        ctx.translate(lp.x + pw * 0.5, lp.y + ph * 0.5);
        ctx.rotate(lp.ang * Math.PI / 180);

        drawPuzzlePiecePath(
          ctx,
          -pw * 0.5,
          -ph * 0.5,
          pw,
          ph,
          {
            top: 1,
            right: -1,
            bottom: 1,
            left: -1
          }
        );

        ctx.fillStyle = fills[(i + 2) % fills.length];
        ctx.fill();

        ctx.restore();
      });

      ctx.restore();

    } else if (templateId === "stamps") {
      const rects = Array.from(
        { length: 9 },
        (_, i) => [
          62 + (i % 3) * 330,
          255 + Math.floor(i / 3) * 316,
          296,
          264
        ]
      );

      scaledBlocks(rects, 1080);

    } else if (templateId === "editorial") {
      scaledBlocks([
        [205, 255, 725, 730],
        [1005, 255, 465, 345],
        [1005, 640, 465, 345],
        [1545, 255, 505, 785],
        [2125, 255, 270, 730],
        [2440, 255, 595, 345],
        [2440, 640, 595, 345]
      ], 3240);

    } else if (templateId === "highlight") {
      for (let i = 0; i < 3; i++) {
        const x = i * 1080;

        block(
          x * w / 3240,
          620 * h / 1350,
          1080 * w / 3240,
          565 * h / 1350,
          i + 1
        );

        ctx.fillStyle = "#fff";

        ctx.fillRect(
          (x + 86) * w / 3240,
          742 * h / 1350,
          335 * w / 3240,
          270 * h / 1350
        );

        block(
          (x + 86) * w / 3240,
          270 * h / 1350,
          335 * w / 3240,
          270 * h / 1350,
          i + 4
        );
      }

    } else if (templateId === "artspace") {
      scaledBlocks([
        [222, 248, 382, 215],
        [622, 132, 280, 331],
        [156, 480, 185, 266],
        [358, 480, 388, 416],
        [764, 480, 156, 236],
        [78, 764, 263, 132],
        [764, 734, 204, 162],
        [212, 914, 292, 284],
        [522, 914, 368, 212]
      ], 1080);

    } else if (templateId === "heart") {
      scaledBlocks([
        [184, 295, 126, 126],
        [338, 295, 126, 126],
        [622, 295, 282, 282],
        [38, 438, 126, 126],
        [184, 438, 280, 280],
        [482, 452, 122, 126],
        [922, 452, 122, 126],
        [38, 592, 126, 126],
        [482, 592, 122, 126],
        [622, 592, 282, 282],
        [922, 592, 122, 126],
        [184, 734, 126, 126],
        [326, 734, 278, 278],
        [622, 890, 124, 124],
        [482, 1030, 122, 126]
      ], 1080);

    } else {
      for (let i = 0; i < 3; i++) {
        block(
          w * i / 3 + 3,
          4,
          w / 3 - 6,
          h - 8,
          i
        );
      }
    }
  }

  // =========================================================
  // API PÚBLICA
  // =========================================================

  window.DumpTemplates = {
    templates,
    draw,
    preview,
    drawStampPath,
    drawPuzzlePiecePath,
    drawStarPath,
    drawHeartPath
  };

})();