(function () {
  "use strict";

  const templates = [
    { id: "clock", name: "Relógio & linha do tempo", blurb: "um ano em volta do sol", count: 3, category: "journal", proportion: "portrait", headline: "O fim de 2026", caption: "O fim de 2026" },
    { id: "cutouts", name: "Recortes coloridos", blurb: "cor + formas vazadas", count: 1, category: "collage", proportion: "portrait" },
    { id: "polaroids", name: "Polaroids coloridas", blurb: "memórias fora da moldura", count: 3, category: "polaroid", proportion: "portrait" },
    { id: "puzzle", name: "Quebra-cabeça", blurb: "uma imagem, várias peças", count: 1, category: "experimental", proportion: "portrait" },
    { id: "stamps", name: "Grade de selos (3×3)", blurb: "nove janelinhas", count: 1, category: "collage", proportion: "portrait", headline: "photo stamp log" },
    { id: "editorial", name: "Editorial numerado", blurb: "recortes em movimento", count: 3, category: "editorial", proportion: "portrait" },
    { id: "highlight", name: "Selo destacado", blurb: "preto e branco + cor", count: 3, category: "fashion", proportion: "portrait" },
    { id: "free", name: "Livre", blurb: "a sua tela em branco", count: 3, category: "minimal", proportion: "portrait" }
  ];

  function drawStampPath(ctx, x, y, w, h, teethX, teethY) {
    teethX = teethX || 11;
    teethY = teethY || 8;
    const rx = w / teethX / 2;
    const ry = h / teethY / 2;
    ctx.beginPath();

    ctx.moveTo(x + rx, y);
    for (let i = 0; i < teethX; i++) {
      const cx = x + rx + i * (rx * 2);
      ctx.arc(cx, y, rx, Math.PI, 0, true);
      ctx.lineTo(cx + rx, y);
    }
    ctx.lineTo(x + w - ry, y);
    for (let i = 0; i < teethY; i++) {
      const cy = y + ry + i * (ry * 2);
      ctx.arc(x + w, cy, ry, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(x + w, cy + ry);
    }
    ctx.lineTo(x + w - rx, y + h);
    for (let i = teethX - 1; i >= 0; i--) {
      const cx = x + rx + i * (rx * 2);
      ctx.arc(cx, y + h, rx, 0, Math.PI, true);
      ctx.lineTo(cx - rx, y + h);
    }
    ctx.lineTo(x + ry, y + h);
    for (let i = teethY - 1; i >= 0; i--) {
      const cy = y + ry + i * (ry * 2);
      ctx.arc(x, cy, ry, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(x, cy - ry);
    }
    ctx.closePath();
  }

  function drawStarPath(ctx, cx, cy, r) {
    const inner = r * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? r : inner;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawHeartPath(ctx, cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.48);
    ctx.bezierCurveTo(cx - size * 0.08, cy + size * 0.34, cx - size * 0.52, cy + size * 0.12, cx - size * 0.52, cy - size * 0.12);
    ctx.bezierCurveTo(cx - size * 0.52, cy - size * 0.38, cx - size * 0.18, cy - size * 0.48, cx, cy - size * 0.18);
    ctx.bezierCurveTo(cx + size * 0.18, cy - size * 0.48, cx + size * 0.52, cy - size * 0.38, cx + size * 0.52, cy - size * 0.12);
    ctx.bezierCurveTo(cx + size * 0.52, cy + size * 0.12, cx + size * 0.08, cy + size * 0.34, cx, cy + size * 0.48);
    ctx.closePath();
  }

  function drawPuzzlePiecePath(ctx, x, y, w, h, tabs) {
    tabs = tabs || { top: 0, right: 0, bottom: 0, left: 0 };
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (tabs.top === 0) ctx.lineTo(x + w, y);
    else {
      const c1 = x + w * 0.18, c2 = x + w * 0.82;
      ctx.lineTo(x + w * 0.38, y);
      ctx.bezierCurveTo(c1, y - h * 0.18 * tabs.top, c1, y - h * 0.24 * tabs.top, x + w * 0.50, y - h * 0.24 * tabs.top);
      ctx.bezierCurveTo(c2, y - h * 0.24 * tabs.top, c2, y - h * 0.18 * tabs.top, x + w * 0.62, y);
      ctx.lineTo(x + w, y);
    }

    if (tabs.right === 0) ctx.lineTo(x + w, y + h);
    else {
      ctx.lineTo(x + w, y + h * 0.38);
      ctx.bezierCurveTo(x + w + w * 0.18 * tabs.right, y + h * 0.18, x + w + w * 0.24 * tabs.right, y + h * 0.18, x + w + w * 0.24 * tabs.right, y + h * 0.50);
      ctx.bezierCurveTo(x + w + w * 0.24 * tabs.right, y + h * 0.82, x + w + w * 0.18 * tabs.right, y + h * 0.82, x + w, y + h * 0.62);
      ctx.lineTo(x + w, y + h);
    }

    if (tabs.bottom === 0) ctx.lineTo(x, y + h);
    else {
      ctx.lineTo(x + w * 0.62, y + h);
      ctx.bezierCurveTo(x + w * 0.82, y + h + h * 0.18 * tabs.bottom, x + w * 0.82, y + h + h * 0.24 * tabs.bottom, x + w * 0.50, y + h + h * 0.24 * tabs.bottom);
      ctx.bezierCurveTo(x + w * 0.18, y + h + h * 0.24 * tabs.bottom, x + w * 0.18, y + h + h * 0.18 * tabs.bottom, x + w * 0.38, y + h);
      ctx.lineTo(x, y + h);
    }

    if (tabs.left === 0) ctx.lineTo(x, y);
    else {
      ctx.lineTo(x, y + h * 0.62);
      ctx.bezierCurveTo(x - w * 0.18 * tabs.left, y + h * 0.82, x - w * 0.24 * tabs.left, y + h * 0.82, x - w * 0.24 * tabs.left, y + h * 0.50);
      ctx.bezierCurveTo(x - w * 0.24 * tabs.left, y + h * 0.18, x - w * 0.18 * tabs.left, y + h * 0.18, x, y + h * 0.38);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, slot, panX, panY, zoom) {
    if (!img) return;
    const scale = Math.max(slot.w / img.width, slot.h / img.height) * (zoom || 1);
    const dw = img.width * scale, dh = img.height * scale;
    const dx = slot.x + (slot.w - dw) / 2 + (panX || 0) * dw;
    const dy = slot.y + (slot.h - dh) / 2 + (panY || 0) * dh;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function text(ctx, value, x, y, size, options) {
    options = options || {};
    ctx.save();
    ctx.font = `${options.weight || "normal"} ${size}px ${options.font || "Arial"}`;
    ctx.textAlign = options.align || "left";
    ctx.textBaseline = options.baseline || "alphabetic";
    ctx.fillStyle = options.color || "#111111";
    ctx.fillText(value, x, y);
    ctx.restore();
  }

  function draw(ctx, templateId, api) {
    const w = api.width, h = api.height;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    if (templateId === "clock") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
      text(ctx, "Janeiro", 540, 325, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Dezembro", 355, 435, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Nov.", 110, 505, 24, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Outubro", 195, 635, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Setembro", 290, 755, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Ago.", 225, 880, 24, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Julho", 675, 1025, 28, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Junho", 755, 890, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Maio", 905, 850, 24, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Abril", 925, 635, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Março", 860, 530, 54, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });
      text(ctx, "Fev.", 720, 365, 24, { align: "center", baseline: "middle", font: "Helvetica Neue, Arial, sans-serif" });

      const slots = [
        { x: 148, y: 480, w: 168, h: 112 }, { x: 702, y: 388, w: 168, h: 112 },
        { x: 742, y: 690, w: 190, h: 152 }, { x: 458, y: 925, w: 158, h: 122 },
        { x: 268, y: 832, w: 165, h: 112 }
      ];
      slots.forEach((slot, i) => api.photo(i, slot.x, slot.y, slot.w, slot.h, { mask: "rect" }));

      ctx.beginPath(); ctx.moveTo(535, 695); ctx.lineTo(788, 580); ctx.moveTo(535, 695); ctx.lineTo(572, 912);
      ctx.strokeStyle = "#111111"; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(565, 708); ctx.quadraticCurveTo(550, 702, 535, 695); ctx.lineTo(230, 560);
      ctx.strokeStyle = "#C8232C"; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.arc(535, 695, 9, 0, Math.PI * 2); ctx.fillStyle = "#111111"; ctx.fill();

      const mural = [
        { x: 1162, y: 318, w: 158, h: 290, tx: 1162, ty: 636, label: "Jan." },
        { x: 1465, y: 235, w: 255, h: 202, tx: 1465, ty: 465, label: "Fev." },
        { x: 1395, y: 568, w: 232, h: 188, tx: 1510, ty: 785, label: "Mar." },
        { x: 1718, y: 648, w: 210, h: 195, tx: 1718, ty: 632, label: "Abr." },
        { x: 1918, y: 175, w: 168, h: 278, tx: 2030, ty: 480, label: "Maio" },
        { x: 2072, y: 505, w: 175, h: 295, tx: 2072, ty: 828, label: "Jun." },
        { x: 2252, y: 250, w: 210, h: 170, tx: 2252, ty: 448, label: "Jul." },
        { x: 2365, y: 648, w: 215, h: 182, tx: 2365, ty: 858, label: "Ago." },
        { x: 2528, y: 392, w: 185, h: 188, tx: 2620, ty: 608, label: "Set." },
        { x: 2652, y: 865, w: 200, h: 325, tx: 2810, ty: 848, label: "Out." },
        { x: 2728, y: 188, w: 215, h: 188, tx: 2895, ty: 405, label: "Nov." },
        { x: 2980, y: 465, w: 185, h: 155, tx: 3072, ty: 648, label: "Dez." }
      ];
      mural.forEach((slot, i) => {
        api.photo(i + 5, slot.x, slot.y, slot.w, slot.h, { mask: "rect" });
        text(ctx, slot.label, slot.tx, slot.ty, 28, { font: "Arial", align: "left", baseline: "alphabetic", color: "#111111" });
      });
      text(ctx, api.caption || "O fim de 2026", 3035, 1055, 30, { font: "Arial", align: "left", baseline: "alphabetic", color: "#111111" });
      return;
    }

    if (templateId === "cutouts") {
      api.photo(0, 0, 0, 1080, 1350, { mask: "rect" });
      ctx.save();
      ctx.globalAlpha = api.decorOpacity ?? 1;
      const pastel = api.background || "#E2D4F0";
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = 1080; maskCanvas.height = 608;
      const maskCtx = maskCanvas.getContext("2d");
      maskCtx.fillStyle = pastel; maskCtx.fillRect(0, 0, 1080, 608);
      maskCtx.globalCompositeOperation = "destination-out";
      const points = [[230,120],[460,145],[630,95],[745,130],[845,110],[225,225],[265,255],[670,215],[515,345],[555,375],[775,355],[795,425],[380,560],[610,585]];
      points.forEach((point, i) => {
        const size = ([45, 95][i % 2] + (i % 3) * 3) * (api.decorScale ?? 1);
        if (api.shape === "heart") drawHeartPath(maskCtx, point[0], point[1], size);
        else if (api.shape === "stamp") drawStampPath(maskCtx, point[0] - size / 2, point[1] - size / 2, size, size, 11, 8);
        else drawStarPath(maskCtx, point[0], point[1], size);
        maskCtx.fill();
      });
      ctx.drawImage(maskCanvas, 0, 0);

      [[490,665],[355,760],[395,815],[210,865],[635,845],[535,925],[780,790]].forEach((point, i) => {
        ctx.fillStyle = pastel;
        ctx.save();
        if (api.shape === "heart") drawHeartPath(ctx, point[0], point[1], (i % 2 ? 78 : 92) * (api.decorScale ?? 1));
        else if (api.shape === "stamp") drawStampPath(ctx, point[0] - 48 * (api.decorScale ?? 1), point[1] - 48 * (api.decorScale ?? 1), 96 * (api.decorScale ?? 1), 96 * (api.decorScale ?? 1), 11, 8);
        else drawStarPath(ctx, point[0], point[1], (i % 2 ? 55 : 68) * (api.decorScale ?? 1));
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      return;
    }

    if (templateId === "polaroids") {
      const frames = [
        { x: 150, color: "#4374C8" }, { x: 905, color: "#F39C24" },
        { x: 1660, color: "#B558C9" }, { x: 2415, color: "#38B2AC" }
      ];
      frames.forEach((frame, i) => {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.16)";
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 12;
        ctx.fillStyle = frame.color;
        ctx.fillRect(frame.x, 162, 670, 1050);
        ctx.restore();
        api.photo(i, frame.x + 46, 208, 578, 805, { mask: "rect" });
      });
      return;
    }

    if (templateId === "puzzle") {
      api.photo(0, 0, 620, 1080, 730, { mask: "rect" });
      const cw = 216, ch = 182.5;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          const x = col * cw, y = 620 + row * ch;
          const tabs = { top: row === 0 ? 0 : (col + row) % 2 ? -1 : 1, right: col === 4 ? 0 : (col + row) % 2 ? 1 : -1, bottom: row === 3 ? 0 : (col + row) % 2 ? -1 : 1, left: col === 0 ? 0 : (col + row) % 2 ? -1 : 1 };
          ctx.save();
          drawPuzzlePiecePath(ctx, x, y, cw, ch, tabs);
          ctx.clip();
          ctx.drawImage(ctx.canvas, x, y, cw, ch, x, y, cw, ch);
          ctx.restore();
          ctx.save();
          drawPuzzlePiecePath(ctx, x, y, cw, ch, tabs);
          ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3; ctx.stroke();
          ctx.restore();
          if (col >= 1 && col <= 3 && row >= 1 && row <= 2) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(x, y, cw, ch);
          }
        }
      }

      const block = { x: 310, y: 65, w: 460, h: 430 };
      const tabsForPiece = { top: 1, right: 1, bottom: -1, left: -1 };
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const pw = block.w / 3, ph = block.h / 2;
          const px = block.x + col * pw, py = block.y + row * ph;
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.14)";
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 5;
          drawPuzzlePiecePath(ctx, px, py, pw, ph, tabsForPiece);
          ctx.clip();
          api.photo(0, px - col * pw, py - row * ph, block.w, block.h, { mask: "rect" });
          ctx.restore();
        }
      }

      const loose = [
        { x: 110, y: 75, angle: -15, sx: 0.05, sy: 0.08 },
        { x: 25, y: 285, angle: 12, sx: 0.18, sy: 0.30 },
        { x: 115, y: 445, angle: -8, sx: 0.42, sy: 0.12 },
        { x: 825, y: 145, angle: 18, sx: 0.68, sy: 0.20 }
      ];
      loose.forEach((piece) => {
        ctx.save();
        ctx.translate(piece.x + 100, piece.y + 90);
        ctx.rotate(piece.angle * Math.PI / 180);
        drawPuzzlePiecePath(ctx, -100, -90, 200, 180, tabsForPiece);
        ctx.clip();
        api.photoFragment ? api.photoFragment(0, piece.sx, piece.sy, 0.28, 0.22, -100, -90, 200, 180, { mask: "rect" }) : api.photo(0, -100, -90, 200, 180, { mask: "rect" });
        ctx.restore();
      });
      return;
    }

    if (templateId === "stamps") {
      ctx.fillStyle = "#F6F5F0";
      ctx.fillRect(0, 0, 1080, 1350);
      text(ctx, api.headline || "photo stamp log", 62, 215, 34, { font: "Helvetica Neue, Arial, sans-serif", color: "#222222" });
      const startX = 62, startY = 255, wSlot = 296, hSlot = 264, gapX = 34, gapY = 52;
      for (let i = 0; i < 9; i++) {
        const col = i % 3, row = Math.floor(i / 3);
        const sx = startX + col * (wSlot + gapX), sy = startY + row * (hSlot + gapY);
        ctx.save();
        drawStampPath(ctx, sx, sy, wSlot, hSlot, 11, 8);
        ctx.clip();
        api.photo(i, sx, sy, wSlot, hSlot, { mask: "rect" });
        ctx.restore();
        text(ctx, String(i + 1).padStart(2, "0"), sx + wSlot, sy + 288, 20, { font: "monospace", align: "right", color: "#777777" });
      }
      return;
    }

    if (templateId === "editorial") {
      const slots = [
        { x: 205, y: 255, w: 725, h: 730, tx: 205, ty: 1020, label: "(01)", align: "left" },
        { x: 1005, y: 255, w: 465, h: 345, tx: 1470, ty: 235, label: "(03)", align: "right" },
        { x: 1005, y: 640, w: 465, h: 345, tx: 1005, ty: 1020, label: "(02)", align: "left" },
        { x: 1545, y: 255, w: 505, h: 785, tx: 1545, ty: 1075, label: "(04)", align: "left" },
        { x: 2125, y: 255, w: 270, h: 730, tx: null, ty: null, label: null },
        { x: 2440, y: 255, w: 595, h: 345, tx: 3035, ty: 235, label: "(06)", align: "right" },
        { x: 2440, y: 640, w: 595, h: 345, tx: 2440, ty: 1020, label: "(05)", align: "left" }
      ];
      slots.forEach((slot, i) => {
        api.photo(i, slot.x, slot.y, slot.w, slot.h, { mask: "rect" });
        if (slot.label) text(ctx, slot.label, slot.tx, slot.ty, 22, { font: "Courier New, monospace", align: slot.align, color: "#444444" });
      });
      return;
    }

    if (templateId === "highlight") {
      for (let i = 0; i < 3; i++) {
        const baseX = i * 1080;
        api.photo(i, baseX, 620, 1080, 565, { mask: "rect" });
        const holes = [
          { x: 86, y: 742 },
          { x: 1080 + 372, y: 795 },
          { x: 2160 + 658, y: 730 }
        ];
        ctx.save();
        drawStampPath(ctx, holes[i].x, holes[i].y, 335, 270, 11);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.restore();

        const stamps = [
          { x: 86, y: 270, align: "right", tx: 1015, ty1: 472, ty2: 512, title: "#SUMMER", sub: "a distant glimpse of the sea" },
          { x: 1080 + 372, y: 230, align: "center", tx: 1620, ty1: 195, ty2: 545, title: "#SUMMER", sub: "a quiet little escape by the coast" },
          { x: 2160 + 658, y: 270, align: "left", tx: 2215, ty1: 278, ty2: 318, title: "#SUMMER", sub: "between the sea and stillness" }
        ];
        const stamp = stamps[i];
        ctx.save();
        drawStampPath(ctx, stamp.x, stamp.y, 335, 270, 11);
        ctx.clip();
        ctx.filter = "grayscale(100%) contrast(115%)";
        api.photo(i, stamp.x, stamp.y, 335, 270, { mask: "rect" });
        ctx.restore();
        ctx.filter = "none";
        text(ctx, stamp.title, stamp.tx, stamp.ty1, 26, { font: "Arial", weight: "bold", align: stamp.align, color: "#111111" });
        text(ctx, stamp.sub, stamp.tx, stamp.ty2, 24, { font: "Arial", align: stamp.align, color: "#333333" });
      }
      return;
    }

    for (let i = 0; i < api.count; i++) {
      const x = i * 1000;
      api.photo(i, x + 58, 58, 884, h - 116, { mask: "rect" });
      text(ctx, String(i + 1).padStart(2, "0"), x + 70, h - 74, 16, { font: "monospace", weight: "bold", color: "#111111" });
      if (i === 0) text(ctx, api.headline, x + 70, 105, 35, { font: "Arial", color: "#111111" });
    }
  }

  window.DumpTemplates = {
    templates,
    draw,
    drawStampPath,
    drawPuzzlePiecePath,
    drawStarPath,
    drawHeartPath,
    drawCoverImage
  };
})();
