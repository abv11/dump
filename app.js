(function () {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const templateById = Object.fromEntries(window.DumpTemplates.templates.map((item) => [item.id, item]));
  const state = {
    mode: "studio", template: "free", count: 3, ratio: "portrait", background: "#ffffff",
    headline: "meu pequeno caos", caption: "um ano em pedaços", font: "serif", shape: "star",
    photos: {}, overlay: null, textLayers: [], selectedSlot: 0, feedGuides: false,
    projectVersion: 2, decorOpacity: 100, decorScale: 100,
    cutoutColor: "#E2D4F0", cutoutColorMode: false,
    templateTexts: {}, accentColor: "#ff1e8a", accentTouched: false, backgroundTouched: false, patternBackground: "stripes",
    patternEmoji: "🎀", patternColor: "#e2a8bf", patternSolidColor: "#f7d6e6",
    patternSecondColor: "#e0f4ff", shadowStrength: 65, visionOrder: [], exportFormat: "image/png",
    dump: { photos: [], layout: "side", background: "#faf7f5", gap: 24, margin: 56, radius: 12, selected: 0 },
    slicer: { image: null, zoom: 1, panX: 0, panY: 0, count: 3, ratio: "portrait" }
  };
  const studioCanvas = $("#studio-canvas"), slicerCanvas = $("#slicer-canvas");
  let pendingSlot = 0, pointerDrag = null, pointers = new Map(), pinchDistance = 0;
  let hydrating = true, saveTimer = 0, saveRevision = 0;
  const BASE_W = 1080;
  const baseHeight = () => state.ratio === "portrait" ? 1350 : state.ratio === "landscape" ? 1000 : 1080;
  const DB_NAME = "dump-studio", DB_STORE = "projects", DB_KEY = "current";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("Seu navegador não oferece armazenamento local para salvar o projeto.")); return; }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE, { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Não foi possível abrir o salvamento local."));
    });
  }
  const database = openDatabase();
  function storeRequest(mode, operation) {
    return database.then((db) => new Promise((resolve, reject) => {
      const transaction = db.transaction(DB_STORE, mode), store = transaction.objectStore(DB_STORE);
      const request = operation(store);
      transaction.oncomplete = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Falha ao acessar o projeto salvo."));
      transaction.onabort = () => reject(transaction.error || new Error("O salvamento local foi interrompido."));
    }));
  }
  function imageToBlob(image) {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width; canvas.height = image.naturalHeight || image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return blobFromCanvas(canvas);
  }
  function imageFromBlob(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob), image = new Image();
      image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Não foi possível restaurar uma imagem salva.")); };
      image.src = url;
    });
  }
  function scheduleSave() {
    if (hydrating) return;
    const revision = ++saveRevision;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      try {
        setStatus("#autosave-status", "salvando neste dispositivo…");
        const photos = [];
        for (const [slot, placement] of Object.entries(state.photos)) {
          photos.push([slot, {
            zoom: placement.zoom, panX: placement.panX, panY: placement.panY,
            rotation: placement.rotation || 0, mirror: Boolean(placement.mirror),
            radius: placement.radius || 0, filter: placement.filter || "color",
            offsetX: placement.offsetX || 0, offsetY: placement.offsetY || 0,
            blob: await imageToBlob(placement.image)
          }]);
        }
        const slicerBlob = state.slicer.image ? await imageToBlob(state.slicer.image) : null;
        const overlayBlob = state.overlay ? await imageToBlob(state.overlay) : null;
        const dumpPhotos = [];
        for (const photo of state.dump.photos) dumpPhotos.push({
          blob: await imageToBlob(photo.image), panX: photo.panX || 0, panY: photo.panY || 0,
          zoom: photo.zoom || 1, size: photo.size || 100, offsetX: photo.offsetX || 0, offsetY: photo.offsetY || 0
        });
        if (revision !== saveRevision) return;
        await storeRequest("readwrite", (store) => store.put({
          id: DB_KEY,
          project: {
            projectVersion: 2,
            mode: state.mode, template: state.template, count: state.count, ratio: state.ratio,
            background: state.background, headline: state.headline, caption: state.caption,
            font: state.font, shape: state.shape, selectedSlot: state.selectedSlot,
            feedGuides: state.feedGuides, textLayers: state.textLayers,
            templateTexts: state.templateTexts, accentColor: state.accentColor,
            accentTouched: state.accentTouched, backgroundTouched: state.backgroundTouched,
            patternBackground: state.patternBackground, patternEmoji: state.patternEmoji,
            patternColor: state.patternColor, patternSolidColor: state.patternSolidColor,
            patternSecondColor: state.patternSecondColor, shadowStrength: state.shadowStrength,
            visionOrder: state.visionOrder, exportFormat: state.exportFormat,
            decorOpacity: state.decorOpacity, decorScale: state.decorScale,
            cutoutColor: state.cutoutColor, cutoutColorMode: state.cutoutColorMode,
            dump: { layout: state.dump.layout, background: state.dump.background, gap: state.dump.gap,
              margin: state.dump.margin, radius: state.dump.radius, photos: dumpPhotos },
            photos, overlayBlob, slicer: {
              blob: slicerBlob, zoom: state.slicer.zoom, panX: state.slicer.panX,
              panY: state.slicer.panY, count: state.slicer.count, ratio: state.slicer.ratio
            }
          }
        }));
        if (revision === saveRevision) setStatus("#autosave-status", "salvo neste dispositivo ✓");
      } catch (error) {
        if (revision === saveRevision) setStatus("#autosave-status", `não foi possível salvar: ${error.message}`);
      }
    }, 500);
  }
  async function restoreProject() {
    try {
      const record = await storeRequest("readonly", (store) => store.get(DB_KEY));
      if (!record || !record.project) return;
      const saved = record.project;
      Object.assign(state, {
        mode: saved.mode || "studio", template: saved.template || "free",
        count: saved.count || 3, ratio: saved.ratio || "portrait",
        background: saved.background || "#faf7f5", headline: saved.headline ?? "meu pequeno caos",
        caption: saved.caption ?? "um ano em pedaços", font: saved.font || "serif",
        shape: saved.shape || "star", selectedSlot: saved.selectedSlot || 0,
        feedGuides: Boolean(saved.feedGuides), textLayers: saved.textLayers || [],
        templateTexts: saved.templateTexts || {}, accentColor: saved.accentColor || "#ff1e8a",
        accentTouched: Boolean(saved.accentTouched), backgroundTouched: Boolean(saved.backgroundTouched),
        patternBackground: saved.patternBackground || "stripes", patternEmoji: saved.patternEmoji || "🎀",
        patternColor: saved.patternColor || "#e2a8bf", patternSolidColor: saved.patternSolidColor || "#f7d6e6",
        patternSecondColor: saved.patternSecondColor || "#e0f4ff", shadowStrength: saved.shadowStrength ?? 65,
        visionOrder: saved.visionOrder || [], exportFormat: saved.exportFormat || "image/png",
        decorOpacity: saved.decorOpacity ?? 100, decorScale: saved.decorScale ?? 100,
        cutoutColor: saved.cutoutColor || "#E2D4F0",
        cutoutColorMode: Boolean(saved.cutoutColorMode)
      });
      state.photos = {};
      for (const [slot, placement] of saved.photos || []) {
        state.photos[slot] = {
          image: await imageFromBlob(placement.blob), zoom: placement.zoom,
          panX: placement.panX, panY: placement.panY, rotation: placement.rotation || 0,
          mirror: Boolean(placement.mirror), radius: placement.radius || 0,
          filter: placement.filter || "color", offsetX: placement.offsetX || 0, offsetY: placement.offsetY || 0
        };
      }
      state.overlay = saved.overlayBlob ? await imageFromBlob(saved.overlayBlob) : null;
      const savedDump = saved.dump || {};
      state.dump = {
        photos: [], layout: savedDump.layout || "side", background: savedDump.background || "#faf7f5",
        gap: savedDump.gap ?? 24, margin: savedDump.margin ?? 56, radius: savedDump.radius ?? 12, selected: 0
      };
      for (const photo of savedDump.photos || []) {
        state.dump.photos.push({
          image: await imageFromBlob(photo.blob), panX: photo.panX || 0,
          panY: photo.panY || 0, zoom: photo.zoom || 1,
          size: photo.size || 100, offsetX: photo.offsetX || 0, offsetY: photo.offsetY || 0
        });
      }
      const savedSlicer = saved.slicer || {};
      state.slicer = {
        image: savedSlicer.blob ? await imageFromBlob(savedSlicer.blob) : null,
        zoom: savedSlicer.zoom || 1, panX: savedSlicer.panX || 0, panY: savedSlicer.panY || 0,
        count: savedSlicer.count || 3, ratio: savedSlicer.ratio || "portrait"
      };
      setStatus("#autosave-status", "projeto anterior recuperado ✓");
    } catch (error) {
      setStatus("#autosave-status", `não foi possível recuperar: ${error.message}`);
    }
  }

  function setStatus(selector, message) { $(selector).textContent = String(message).toLocaleLowerCase("pt-BR"); }
  function imageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), image = new Image();
      image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Não deu pra abrir essa imagem.")); };
      image.src = url;
    });
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }
  function pathShape(ctx, x, y, w, h, kind, append, radius) {
    if (!append) ctx.beginPath();
    if (kind === "circle") { ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); return; }
    if (kind === "heart") {
      ctx.moveTo(x + w / 2, y + h * .92);
      ctx.bezierCurveTo(x + w * .05, y + h * .58, x - w * .05, y + h * .25, x + w * .25, y + h * .14);
      ctx.bezierCurveTo(x + w * .4, y + h * .08, x + w * .5, y + h * .22, x + w / 2, y + h * .25);
      ctx.bezierCurveTo(x + w * .58, y + h * .02, x + w * .98, y + h * .08, x + w * .98, y + h * .38);
      ctx.bezierCurveTo(x + w * .98, y + h * .62, x + w * .73, y + h * .83, x + w / 2, y + h * .92); return;
    }
    if (kind === "star") {
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .23 : .48;
        const px = x + w / 2 + Math.cos(angle) * w * radius, py = y + h / 2 + Math.sin(angle) * h * radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); return;
    }
    if (kind === "puzzle") {
      const r = Math.min(w, h) * .18;
      ctx.moveTo(x, y); ctx.lineTo(x + w * .32, y); ctx.bezierCurveTo(x + w * .28, y - r, x + w * .72, y - r, x + w * .68, y);
      ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h * .32); ctx.bezierCurveTo(x + w + r, y + h * .28, x + w + r, y + h * .72, x + w, y + h * .68);
      ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); return;
    }
    if (kind === "stamp") {
      const teeth = 12, stepX = w / teeth, stepY = h / teeth, inset = Math.min(w, h) * .035;
      for (let i = 0; i < teeth; i++) {
        const xx = x + i * stepX;
        if (!i) ctx.moveTo(xx, y + inset);
        ctx.lineTo(xx + stepX * .5, y); ctx.lineTo(xx + stepX, y + inset);
      }
      for (let i = 0; i < teeth; i++) { const yy = y + i * stepY; ctx.lineTo(x + w - inset, yy + stepY * .5); ctx.lineTo(x + w, yy + stepY); }
      for (let i = teeth; i > 0; i--) { const xx = x + i * stepX; ctx.lineTo(xx - stepX * .5, y + h); ctx.lineTo(xx - stepX, y + h - inset); }
      for (let i = teeth; i > 0; i--) { const yy = y + i * stepY; ctx.lineTo(x + inset, yy - stepY * .5); ctx.lineTo(x, yy - stepY); }
      ctx.closePath(); return;
    }
    roundedRect(ctx, x, y, w, h, kind === "rect" ? 0 : radius ?? 8);
  }

  function drawStudio(ctx, width, height, exportMode) {
    const templateItem = templateById[state.template];
    const slideWidth = templateItem && templateItem.slideWidth ? templateItem.slideWidth : BASE_W;
    const unitScale = width / (slideWidth * state.count);
    ctx.save(); ctx.scale(unitScale, unitScale);
    const logicalH = height / unitScale;
    function photoImage(slot, x, y, w, h, opts, sourceRect) {
      opts = opts || {};
      const placement = state.photos[slot];
      if (!placement) {
        if (opts.placeholder === false) return;
        ctx.fillStyle = "#f4f0ed"; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "#b8aeaa"; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
        ctx.strokeRect(x + 8, y + 8, w - 16, h - 16); ctx.setLineDash([]);
        ctx.fillStyle = "#615a57"; ctx.textAlign = "center";
        ctx.font = "16px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("toque pra por foto", x + w / 2, y + h / 2);
        return;
      }
      const image = placement.image, iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
      ctx.filter = opts.filter || "none";
      if (sourceRect) {
        const sx = sourceRect.x * iw, sy = sourceRect.y * ih, sw = sourceRect.w * iw, sh = sourceRect.h * ih;
        const scale = Math.max(w / sw, h / sh), dw = sw * scale, dh = sh * scale;
        ctx.drawImage(image, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        return;
      }
      const scale = Math.max(w / iw, h / ih) * (placement.zoom || 1), dw = iw * scale, dh = ih * scale;
      ctx.drawImage(image, x + (w - dw) / 2 + (placement.panX || 0) * dw,
        y + (h - dh) / 2 + (placement.panY || 0) * dh, dw, dh);
    }
    const api = {
      width: slideWidth * state.count, height: logicalH, count: state.count, background: state.background,
      headline: state.headline, caption: state.caption, shape: state.shape,
      decorOpacity: state.decorOpacity / 100, decorScale: state.decorScale / 100,
      cutoutColor: state.cutoutColor, cutoutColorMode: state.cutoutColorMode,
      accentColor: state.accentTouched ? state.accentColor : null,
      backgroundColor: state.backgroundTouched ? state.background : null,
      shadowStrength: state.shadowStrength / 100,
      patternBackground: state.patternBackground, patternEmoji: state.patternEmoji,
      patternColor: state.patternColor, patternSolidColor: state.patternSolidColor,
      patternSecondColor: state.patternSecondColor, visionOrder: state.visionOrder,
      hasPhoto(slot) { return Boolean(state.photos[slot]); },
      rect(x, y, w, h, fill, stroke, lineWidth) {
        if (fill && fill !== "transparent") { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 2; ctx.strokeRect(x, y, w, h); }
      },
      line(x1, y1, x2, y2, color, lineWidth) {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = lineWidth || 2; ctx.stroke();
      },
      circle(x, y, radius, fill, stroke, lineWidth) {
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
        if (fill && fill !== "transparent") { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 2; ctx.stroke(); }
      },
      shapePath(context, x, y, w, h, kind) { pathShape(context, x, y, w, h, kind); },
      text(value, x, y, size, opts) {
        opts = opts || {};
        const selectedFont = value === state.headline || value === state.caption ? state.font : opts.font;
        const fontFamily = selectedFont === "mono" ? "monospace" : selectedFont === "script" ? '"Instrument Serif", serif' : selectedFont === "sans" ? '"Plus Jakarta Sans", sans-serif' : '"Instrument Serif", serif';
        ctx.save(); ctx.textAlign = opts.align || "left"; ctx.textBaseline = "alphabetic";
        ctx.fillStyle = opts.fill || "#181818";
        ctx.font = `${opts.italic || selectedFont === "script" ? "italic " : ""}${opts.weight || "normal"} ${size}px ${fontFamily}`;
        ctx.fillText(String(value), x, y); ctx.restore();
      },
      photo(slot, x, y, w, h, opts) {
        opts = opts || {};
        const placement = state.photos[slot];
        if (state.template === "vision2027" && placement) {
          x += placement.offsetX || 0;
          y += placement.offsetY || 0;
        }
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(((placement && placement.rotation) || 0) * Math.PI / 180);
        ctx.scale(placement && placement.mirror ? -1 : 1, 1);
        const radius = placement ? Math.min(w, h) * (placement.radius || 0) / 100 : 0;
        pathShape(ctx, -w / 2, -h / 2, w, h, opts.mask || (radius ? "round" : "rect"), false, radius);
        ctx.clip();
        const filter = placement && placement.filter === "bw" ? "grayscale(100%) contrast(115%)" : opts.filter || "none";
        photoImage(slot, -w / 2, -h / 2, w, h, { ...opts, filter });
        ctx.filter = "none";
        ctx.restore();
      },
      fillWithHoles(x, y, w, h, holes, fill) {
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h);
        holes.forEach((hole) => pathShape(ctx, hole.x, hole.y, hole.w, hole.h, hole.shape, true));
        ctx.clip("evenodd"); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.restore();
      },
      photoFragment(slot, sx, sy, sw, sh, x, y, w, h, opts) {
        opts = opts || {};
        ctx.save(); pathShape(ctx, x, y, w, h, opts.mask || "rect"); ctx.clip();
        const placement = state.photos[slot];
        const filter = placement && placement.filter === "bw" ? "grayscale(100%) contrast(115%)" : opts.filter || "none";
        photoImage(slot, x, y, w, h, { ...opts, filter }, { x: sx, y: sy, w: sw, h: sh });
        ctx.filter = "none"; ctx.restore();
      },
      emoji(value, x, y, size, color) {
        if (!value) return;
        const stamp = document.createElement("canvas");
        stamp.width = 128; stamp.height = 128;
        const stampContext = stamp.getContext("2d");
        stampContext.textAlign = "center"; stampContext.textBaseline = "middle";
        stampContext.font = `${size}px sans-serif`;
        stampContext.fillText(value, 64, 64);
        stampContext.globalCompositeOperation = "source-in";
        stampContext.fillStyle = color; stampContext.fillRect(0, 0, 128, 128);
        ctx.drawImage(stamp, x - size / 2, y - size / 2, size, size);
      },
      photoFrameCrop(slot, frameWidth, frameHeight, targetAspect) {
        const placement = state.photos[slot];
        if (!placement) return { x: .2, y: .2, w: .6, h: .6 };
        const iw = placement.image.naturalWidth || placement.image.width, ih = placement.image.naturalHeight || placement.image.height;
        const scale = Math.max(frameWidth / iw, frameHeight / ih) * placement.zoom;
        const dw = iw * scale, dh = ih * scale;
        const dx = (frameWidth - dw) / 2 + placement.panX * dw;
        const dy = (frameHeight - dh) / 2 + placement.panY * dh;
        const x = Math.max(0, -dx / dw), y = Math.max(0, -dy / dh);
        let w = Math.min(1, (frameWidth - dx) / dw) - x;
        let h = Math.min(1, (frameHeight - dy) / dh) - y;
        if (w * iw / (h * ih) > targetAspect) w = h * ih * targetAspect / iw;
        else h = w * iw / (targetAspect * ih);
        return { x: x + (Math.min(1, (frameWidth - dx) / dw) - x - w) / 2,
          y: y + (Math.min(1, (frameHeight - dy) / dh) - y - h) / 2, w, h };
      }
    };
    const nativeFillText = ctx.fillText;
    const templateDefaults = [];
    let textIndex = 0;
    ctx.fillText = function (value, ...args) {
      const fallback = String(value);
      if (fallback === "toque pra por foto") return nativeFillText.call(this, value, ...args);
      const index = textIndex++;
      templateDefaults[index] = fallback;
      const overrides = state.templateTexts[state.template] || [];
      const text = Object.prototype.hasOwnProperty.call(overrides, index) ? overrides[index] : fallback;
      if (text !== "") return nativeFillText.call(this, text, ...args);
    };
    window.DumpTemplates.draw(ctx, state.template, api);
    ctx.fillText = nativeFillText;
    if (!exportMode) renderTemplateTextFields(templateDefaults);
    if (state.overlay) {
      ctx.save(); ctx.globalAlpha = 1; ctx.drawImage(state.overlay, 0, 0, slideWidth * state.count, logicalH); ctx.restore();
    }
    state.textLayers.forEach((layer) => {
      if (layer.visible === false) return;
      ctx.save();
      ctx.globalAlpha = (layer.opacity ?? 100) / 100;
      const x = layer.x, y = layer.y;
      ctx.translate(x, y);
      ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
      api.text(layer.text, 0, 0, layer.size, { font: layer.font, fill: layer.color });
      ctx.restore();
    });
    if (state.feedGuides && !exportMode) {
      ctx.save(); ctx.strokeStyle = "rgba(255,30,138,.42)"; ctx.lineWidth = 2; ctx.setLineDash([9, 8]);
      const aspectHeight = state.ratio === "portrait" ? 1350 : state.ratio === "landscape" ? 1000 : 1080;
      const aspectWidth = slideWidth;
      const guideHeight = Math.min(logicalH, aspectHeight);
      const guideWidth = Math.min(aspectWidth, guideHeight * (3 / 4));
      for (let x = 0; x < slideWidth * state.count; x += slideWidth) {
        ctx.strokeRect(x + (slideWidth - guideWidth) / 2, (logicalH - guideHeight) / 2, guideWidth, guideHeight);
      }
      ctx.restore();
    }
    ctx.restore();
    scheduleSave();
  }

  function resizeStudioCanvas() {
    const width = state.count * 800, height = state.ratio === "portrait" ? 1000 : state.ratio === "landscape" ? 500 : 800;
    studioCanvas.width = width; studioCanvas.height = height;
    const slideWidth = state.count === 1 ? studioCanvas.parentElement.clientWidth : Math.min(260, Math.max(155, (window.innerWidth - 80) / 1.5));
    studioCanvas.style.width = `${state.count * slideWidth}px`;
    studioCanvas.style.height = `${slideWidth * (state.ratio === "portrait" ? 1.25 : state.ratio === "landscape" ? .625 : 1)}px`;
    drawStudio(studioCanvas.getContext("2d"), width, height, false);
    $("#canvas-dimensions").textContent = `${state.count} ${state.count === 1 ? "lâmina" : "lâminas"} · ${state.ratio === "portrait" ? "4:5" : state.ratio === "landscape" ? "16:10" : "1:1"}`;
  }

  function sliceSlots() {
    const item = templateById[state.template];
    if (item && item.photos) return Array.from({ length: item.photos }, (_, i) => i);
    const ids = state.template === "stamps" ? 9 : state.template === "clock" ? 17 : state.template === "editorial" ? 7 :
      state.template === "polaroids" ? 4 : state.template === "free" ? state.count :
      state.template === "highlight" ? state.count : state.template === "cutouts" ? 2 :
      state.template === "artspace" ? 9 : state.template === "heart" ? 15 : 1;
    return Array.from({ length: ids }, (_, i) => i);
  }

  function renderPhotoSlots() {
    const host = $("#photo-slots"); host.innerHTML = "";
    sliceSlots().forEach((slot) => {
      const placement = state.photos[slot];
      const row = document.createElement("div");
      row.className = "slot-row";
      const button = document.createElement("button");
      button.className = `slot-button${placement ? " has-image" : ""}${state.selectedSlot === slot ? " selected" : ""}`;
      button.type = "button";
      button.textContent = `${state.template === "cutouts" ? `foto ${slot + 1}` : String(slot + 1).padStart(2, "0")} ${placement ? "✓" : "+"}`;
      button.setAttribute("aria-label", placement ? `selecionar foto ${slot + 1}` : `adicionar foto ${slot + 1}`);
      button.addEventListener("click", () => {
        pendingSlot = slot; state.selectedSlot = slot;
        updatePhotoControls();
        renderPhotoSlots();
        if (!placement) $("#photo-input").click();
        else { renderPhotoSlots(); resizeStudioCanvas(); }
      });
      row.appendChild(button);
      if (placement) {
        const remove = document.createElement("button");
        remove.className = "slot-remove";
        remove.type = "button";
        remove.textContent = "×";
        remove.title = `remover foto ${slot + 1}`;
        remove.setAttribute("aria-label", `remover foto ${slot + 1}`);
        remove.addEventListener("click", () => {
          delete state.photos[slot];
          if (state.selectedSlot === slot) state.selectedSlot = 0;
          renderPhotoSlots(); updatePhotoControls(); resizeStudioCanvas(); scheduleSave();
        });
        row.appendChild(remove);
      }
      host.appendChild(row);
    });
  }

  function renderTemplateTextFields(defaults) {
    const host = $("#template-text-fields");
    const signature = `${state.template}:${JSON.stringify(defaults)}`;
    if (host.dataset.signature === signature) return;
    host.dataset.signature = signature;
    host.replaceChildren();
    const overrides = state.templateTexts[state.template] || [];
    defaults.forEach((fallback, index) => {
      const label = document.createElement("label");
      label.className = "template-text-field";
      const title = document.createElement("span");
      title.textContent = `texto ${String(index + 1).padStart(2, "0")} · ${fallback ? fallback.slice(0, 32) : "sem texto"}`;
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 180;
      input.value = Object.prototype.hasOwnProperty.call(overrides, index) ? overrides[index] : fallback;
      input.setAttribute("aria-label", `texto ${index + 1} do modelo`);
      input.addEventListener("input", () => {
        if (!state.templateTexts[state.template]) state.templateTexts[state.template] = [];
        state.templateTexts[state.template][index] = input.value;
        resizeStudioCanvas();
      });
      label.append(title, input);
      host.appendChild(label);
    });
  }

  function updatePhotoControls() {
    const photo = state.photos[state.selectedSlot];
    $("#zoom-slider").value = String(photo ? photo.zoom : 1);
    $("#zoom-value").textContent = `${(photo ? photo.zoom : 1).toFixed(1)}×`;
    $("#photo-rotation").value = String(photo ? photo.rotation || 0 : 0);
    $("#rotation-value").textContent = `${photo ? photo.rotation || 0 : 0}°`;
    $("#photo-radius").value = String(photo ? photo.radius || 0 : 0);
    $("#radius-value").textContent = `${photo ? photo.radius || 0 : 0}%`;
    $("#photo-mirror").checked = Boolean(photo && photo.mirror);
    $("#photo-filter").value = photo ? photo.filter || "color" : "color";
    $("#remove-photo").disabled = !photo;
    document.querySelectorAll(".photo-transform-controls input, .photo-transform-controls select").forEach((control) => {
      if (control.id !== "remove-photo") control.disabled = !photo;
    });
  }

  function renderTemplates() {
    const host = $("#template-list"); host.innerHTML = "";
    const filters = $("#template-filters");
    if (!filters.dataset.ready) {
      const categories = ["todos", ...new Set(window.DumpTemplates.templates.map((item) => item.category).filter(Boolean))];
      filters.innerHTML = "";
      categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button"; button.className = "template-filter"; button.textContent = category;
        button.dataset.category = category;
        button.addEventListener("click", () => {
          filters.querySelectorAll(".template-filter").forEach((filter) => filter.classList.toggle("active", filter === button));
          renderTemplates();
        });
        filters.appendChild(button);
      });
      filters.dataset.ready = "true";
      filters.querySelector(".template-filter").classList.add("active");
    }
    const activeCategory = filters.querySelector(".template-filter.active")?.dataset.category || "todos";
    const visible = window.DumpTemplates.templates.filter((item) => activeCategory === "todos" || item.category === activeCategory);
    $("#template-count").textContent = `${visible.length} opções`;
    visible.forEach((item) => {
      const index = window.DumpTemplates.templates.indexOf(item);
      const button = document.createElement("button"); button.type = "button";
      button.className = `template-choice${state.template === item.id ? " active" : ""}`;
      button.dataset.template = item.id;
      const preview = document.createElement("canvas");
      preview.className = "template-preview"; preview.width = 200; preview.height = 100;
      preview.setAttribute("aria-hidden", "true");
      window.DumpTemplates.preview(preview, item.id);
      const info = document.createElement("span");
      const name = document.createElement("strong"), description = document.createElement("small");
      name.textContent = `${String(index + 1).padStart(2, "0")} · ${item.name}`;
      description.textContent = item.blurb;
      info.append(name, description);
      button.append(preview, info);
      button.addEventListener("click", () => {
        state.template = item.id; state.count = item.count;
        state.ratio = item.ratio || "portrait";
        $("#slide-count").value = String(item.count);
        $("#aspect-ratio").value = state.ratio;
        $("#current-template-title").textContent = item.name;
        state.headline = item.headline ?? "meu pequeno caos";
        state.caption = item.caption ?? "um ano em pedaços";
        state.selectedSlot = 0;
        renderTemplates(); renderPhotoSlots(); updateTemplateControls(); resizeStudioCanvas();
      });
      host.appendChild(button);
    });
  }

  function updateTemplateControls() {
    const isFree = state.template === "free";
    document.querySelectorAll(".free-only").forEach((control) => { control.hidden = !isFree; });
    $(".cutout-controls").hidden = state.template !== "cutouts";
    $(".pattern-controls").hidden = state.template !== "padraoListrado";
    $(".polaroid-controls").hidden = !["polaroid5", "polaroids"].includes(state.template);
    $("#decor-scale-value").textContent = `${state.decorScale}%`;
    $("#pattern-background").value = state.patternBackground;
    $("#pattern-emoji").value = state.patternEmoji;
    $("#pattern-color").value = state.patternColor;
    $("#pattern-solid-color").value = state.patternSolidColor;
    $("#pattern-second-color").value = state.patternSecondColor;
    $("#shadow-strength").value = String(state.shadowStrength);
    $("#shadow-value").textContent = `${state.shadowStrength}%`;
    const cutoutModeButton = $("#cutout-mode-toggle");
    cutoutModeButton.textContent = state.cutoutColorMode ? "usar 2ª foto" : "usar cor";
    cutoutModeButton.setAttribute("aria-label", state.cutoutColorMode ? "Alternar para usar a segunda foto" : "Alternar para usar cor sólida");
  }

  function setStudioZoom(value) {
    const placement = state.photos[state.selectedSlot];
    if (placement) placement.zoom = Number(value);
    $("#zoom-value").textContent = `${Number(value).toFixed(1)}×`; resizeStudioCanvas(); scheduleSave();
  }

  function setupTextLayers() {
    const host = $("#text-layers"); host.innerHTML = "";
    state.textLayers.forEach((layer, index) => {
      const wrap = document.createElement("div"); wrap.className = "text-layer-item";
      const input = document.createElement("input"); input.type = "text"; input.value = layer.text; input.maxLength = 70;
      input.setAttribute("aria-label", `texto livre ${index + 1}`);
      input.addEventListener("input", () => { layer.text = input.value; resizeStudioCanvas(); });
      const actions = document.createElement("div");
      const visible = document.createElement("button"); visible.type = "button";
      visible.textContent = layer.visible === false ? "○" : "●"; visible.title = "mostrar ou ocultar";
      visible.addEventListener("click", () => { layer.visible = layer.visible === false; setupTextLayers(); resizeStudioCanvas(); });
      const duplicate = document.createElement("button"); duplicate.type = "button"; duplicate.textContent = "⧉"; duplicate.title = "duplicar texto";
      duplicate.addEventListener("click", () => { state.textLayers.splice(index + 1, 0, { ...layer, x: (layer.x || 80) + 20, y: (layer.y || 100) + 20 }); setupTextLayers(); resizeStudioCanvas(); });
      const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "×"; remove.title = "remover texto";
      remove.addEventListener("click", () => { state.textLayers.splice(index, 1); setupTextLayers(); resizeStudioCanvas(); });
      actions.append(visible, duplicate, remove); wrap.append(input, actions); host.appendChild(wrap);
    });
  }

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height };
  }
  function updateStudioPan(dx, dy) {
    const image = state.photos[state.selectedSlot]; if (!image) return;
    if (state.template === "vision2027") {
      const templateItem = templateById[state.template];
      const scale = studioCanvas.width / (templateItem.slideWidth * state.count);
      image.offsetX = (image.offsetX || 0) + dx / scale;
      image.offsetY = (image.offsetY || 0) + dy / scale;
      scheduleSave();
      return;
    }
    const viewport = selectedViewport();
    const scale = Math.max(viewport.width / image.image.width, viewport.height / image.image.height) * image.zoom;
    const displayedWidth = image.image.width * scale, displayedHeight = image.image.height * scale;
    const templateItem = templateById[state.template];
    const slideWidth = templateItem && templateItem.slideWidth ? templateItem.slideWidth : BASE_W;
    const canvasScale = studioCanvas.width / (slideWidth * state.count);
    dx /= canvasScale; dy /= canvasScale;
    image.panX = Math.max(-.8, Math.min(.8, image.panX + dx / displayedWidth));
    image.panY = Math.max(-.8, Math.min(.8, image.panY + dy / displayedHeight));
    scheduleSave();
  }
  function studioSlotAt(point) {
    const templateItem = templateById[state.template];
    const slideWidth = templateItem && templateItem.slideWidth ? templateItem.slideWidth : BASE_W;
    const scale = studioCanvas.width / (slideWidth * state.count);
    const x = point.x / scale, y = point.y / scale;
    const rects = studioSlotRects();
    if (state.template === "vision2027") {
      const order = state.visionOrder.length ? state.visionOrder : rects.map((_, index) => index);
      for (let cursor = order.length - 1; cursor >= 0; cursor--) {
        const index = order[cursor], rect = rects[index];
        if (rect && x >= rect[0] && x <= rect[0] + rect[2] && y >= rect[1] && y <= rect[1] + rect[3]) return index;
      }
    }
    let nearest = { index: 0, distance: Infinity };
    rects.forEach((rect, index) => {
      if (x >= rect[0] && x <= rect[0] + rect[2] && y >= rect[1] && y <= rect[1] + rect[3]) {
        nearest = { index, distance: 0 };
        return;
      }
      const distance = Math.hypot(x - rect[0] - rect[2] / 2, y - rect[1] - rect[3] / 2);
      if (distance < nearest.distance) nearest = { index, distance };
    });
    return nearest.index;
  }
  function studioSlotRects() {
    if (state.template === "clock") return [
      [148,480,168,112],[702,388,168,112],[742,690,190,152],[458,925,158,122],[268,832,165,112],
      [1162,318,158,290],[1465,235,255,202],[1395,568,232,188],[1718,648,210,195],[1918,175,168,278],
      [2072,505,175,295],[2252,250,210,170],[2365,648,215,182],[2528,392,185,188],[2652,865,200,325],
      [2728,188,215,188],[2980,465,185,155]
    ];
    if (state.template === "cutouts") return [[0,0,1080,675],[0,675,1080,675]];
    if (state.template === "polaroids") return [[196,208,578,805],[951,208,578,805],[1706,208,578,805],[2461,208,578,805]];
    if (state.template === "puzzle") return [[0,620,1080,730]];
    if (state.template === "stamps") return Array.from({length:9},(_,i)=>[62+(i%3)*330,255+Math.floor(i/3)*316,296,264]);
    if (state.template === "editorial") return [[205,255,725,730],[1005,255,465,345],[1005,640,465,345],[1545,255,505,785],[2125,255,270,730],[2440,255,595,345],[2440,640,595,345]];
    if (state.template === "highlight") return Array.from({length:3},(_,i)=>[i*1080,620,1080,565]);
    if (state.template === "artspace") return [[222,248,382,215],[622,132,280,331],[156,480,185,266],[358,480,388,416],[764,480,156,236],[78,764,263,132],[764,734,204,162],[212,914,292,284],[522,914,368,212]];
    if (state.template === "heart") return [[184,295,126,126],[338,295,126,126],[622,295,282,282],[38,438,126,126],[184,438,280,280],[482,452,122,126],[922,452,122,126],[38,592,126,126],[482,592,122,126],[622,592,282,282],[922,592,122,126],[184,734,126,126],[326,734,278,278],[622,890,124,124],[482,1030,122,126]];
    const expandedItem = templateById[state.template];
    if (expandedItem && expandedItem.slotRects) {
      if (state.template !== "vision2027") return expandedItem.slotRects;
      return expandedItem.slotRects.map((rect, slot) => {
        const photo = state.photos[slot];
        return photo ? [rect[0] + (photo.offsetX || 0), rect[1] + (photo.offsetY || 0), rect[2], rect[3]] : rect;
      });
    }
    const item = templateById[state.template];
    if (item && item.photos) {
      const cols = item.photos > 12 ? Math.min(6, item.photos) : item.photos > 6 ? 4 : item.photos > 2 ? 3 : 2;
      const rows = Math.ceil(item.photos / cols);
      const cw = (1080 - 128 - (cols - 1) * 18) / cols;
      const ch = (baseHeight() - 200 - (rows - 1) * 18) / rows;
      return Array.from({ length: item.photos }, (_, i) => {
        const pane = item.count > 1 ? i % item.count : 0;
        const paneIndex = item.count > 1 ? Math.floor(i / item.count) : i;
        return [
          pane * 1080 + 64 + (paneIndex % cols) * (cw + 18),
          100 + Math.floor(paneIndex / cols) * (ch + 18),
          cw,
          ch
        ];
      });
    }
    return Array.from({length:state.count},(_,i)=>[i*BASE_W+58,58,964,baseHeight()-116]);
  }
  function selectedViewport() {
    const rect = studioSlotRects()[state.selectedSlot] || [0,0,BASE_W,baseHeight()];
    return { width: rect[2], height: rect[3] };
  }

  studioCanvas.addEventListener("pointerdown", (event) => {
    studioCanvas.setPointerCapture(event.pointerId);
    const point = canvasPoint(studioCanvas, event);
    if (!pointers.size) {
      state.selectedSlot = studioSlotAt(point);
      const selected = state.photos[state.selectedSlot];
      updatePhotoControls();
      renderPhotoSlots();
      if (state.template === "vision2027" && selected) {
        state.visionOrder = (state.visionOrder.length ? state.visionOrder : sliceSlots()).filter((slot) => slot !== state.selectedSlot);
        state.visionOrder.push(state.selectedSlot);
      }
    }
    pointers.set(event.pointerId, point);
    if (pointers.size === 2) {
      const values = Array.from(pointers.values()); pinchDistance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y); return;
    }
    pointerDrag = { x: point.x, y: point.y, startX: point.x, startY: point.y };
  });
  studioCanvas.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    const point = canvasPoint(studioCanvas, event), previous = pointers.get(event.pointerId);
    pointers.set(event.pointerId, point);
    if (pointers.size === 2) {
      const values = Array.from(pointers.values()), distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
      if (pinchDistance && state.photos[state.selectedSlot]) setStudioZoom(Math.max(1, Math.min(3, state.photos[state.selectedSlot].zoom * distance / pinchDistance)));
      pinchDistance = distance; return;
    }
    if (!pointerDrag) return;
    updateStudioPan(point.x - previous.x, point.y - previous.y);
    pointerDrag = { x: point.x, y: point.y, startX: pointerDrag.startX, startY: pointerDrag.startY };
    resizeStudioCanvas();
  });
  studioCanvas.addEventListener("pointerup", (event) => {
    const point = canvasPoint(studioCanvas, event);
    if (pointers.size === 1 && pointerDrag && Math.hypot(point.x - pointerDrag.startX, point.y - pointerDrag.startY) < 10) {
      pendingSlot = studioSlotAt(point); state.selectedSlot = pendingSlot;
      updatePhotoControls(); renderPhotoSlots();
      if (!state.photos[pendingSlot]) $("#photo-input").click();
    }
    pointers.delete(event.pointerId); if (!pointers.size) pointerDrag = null;
  });
  studioCanvas.addEventListener("pointercancel", (event) => { pointers.delete(event.pointerId); if (!pointers.size) pointerDrag = null; });
  studioCanvas.addEventListener("wheel", (event) => {
    if (!state.photos[state.selectedSlot]) return;
    event.preventDefault(); setStudioZoom(Math.max(1, Math.min(3, state.photos[state.selectedSlot].zoom + (event.deltaY < 0 ? .08 : -.08))));
  }, { passive: false });

  function renderSlicer() {
    const s = state.slicer, width = s.count * 800, height = s.ratio === "portrait" ? 1000 : 800;
    slicerCanvas.width = width; slicerCanvas.height = height;
    slicerCanvas.style.width = `${s.count * Math.min(300, Math.max(170, (window.innerWidth - 80) / 1.4))}px`;
    slicerCanvas.style.height = `${Math.min(300, Math.max(170, (window.innerWidth - 80) / 1.4)) * (s.ratio === "portrait" ? 1.25 : 1)}px`;
    const ctx = slicerCanvas.getContext("2d"); ctx.clearRect(0, 0, width, height);
    if (s.image) {
      const scale = Math.max(width / s.image.width, height / s.image.height) * s.zoom;
      const dw = s.image.width * scale, dh = s.image.height * scale;
      ctx.drawImage(s.image, (width - dw) / 2 + s.panX, (height - dh) / 2 + s.panY, dw, dh);
      $("#slicer-empty").hidden = true;
      ctx.save(); ctx.strokeStyle = "rgba(255,30,138,.9)"; ctx.lineWidth = 3; ctx.setLineDash([10, 9]);
      for (let i = 1; i < s.count; i++) { ctx.beginPath(); ctx.moveTo(i * 800, 0); ctx.lineTo(i * 800, height); ctx.stroke(); }
      ctx.restore();
    } else { $("#slicer-empty").hidden = false; }
    $("#slicer-info").textContent = `${s.count} lâminas · ${s.ratio === "portrait" ? "4:5" : "1:1"} · saída ${s.ratio === "portrait" ? "1080×1350" : "1080×1080"} px por lâmina`;
    scheduleSave();
  }
  function slicerPoint(event) {
    const rect = slicerCanvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * slicerCanvas.width / rect.width,
      y: (event.clientY - rect.top) * slicerCanvas.height / rect.height };
  }
  slicerCanvas.addEventListener("pointerdown", (event) => {
    if (!state.slicer.image) return;
    slicerCanvas.setPointerCapture(event.pointerId); pointerDrag = slicerPoint(event);
  });
  slicerCanvas.addEventListener("pointermove", (event) => {
    if (!pointerDrag || !state.slicer.image) return;
    const point = slicerPoint(event);
    state.slicer.panX += point.x - pointerDrag.x; state.slicer.panY += point.y - pointerDrag.y;
    pointerDrag = point; renderSlicer();
  });
  ["pointerup", "pointercancel"].forEach((name) => slicerCanvas.addEventListener(name, () => { pointerDrag = null; }));

  function coverDumpImage(ctx, photo, x, y, w, h) {
    if (!photo) return;
    const size = (photo.size || 100) / 100;
    const fw = w * size, fh = h * size;
    const fx = x + (w - fw) / 2 + (photo.offsetX || 0) * w / 100;
    const fy = y + (h - fh) / 2 + (photo.offsetY || 0) * h / 100;
    ctx.save();
    ctx.beginPath();
    const radius = Math.min(state.dump.radius, fw / 2, fh / 2);
    ctx.roundRect ? ctx.roundRect(fx, fy, fw, fh, radius) : ctx.rect(fx, fy, fw, fh);
    ctx.clip();
    const image = photo.image, iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const scale = Math.max(fw / iw, fh / ih) * (photo.zoom || 1);
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(image, fx + (fw - dw) / 2 + (photo.panX || 0) * dw,
      fy + (fh - dh) / 2 + (photo.panY || 0) * dh, dw, dh);
    ctx.restore();
  }

  function getDumpRects(w, h) {
    const photos = state.dump.photos;
    const gap = state.dump.gap * 4, margin = state.dump.margin * 4;
    const rects = [];
    if (!photos.length) return rects;

    if (state.dump.layout === "side") {
      const cw = (w - margin * 2 - gap * (photos.length - 1)) / photos.length;
      photos.forEach((photo, i) => rects.push({ x: margin + i * (cw + gap), y: margin, w: cw, h: h - margin * 2 }));
    } else if (state.dump.layout === "grid") {
      const cols = photos.length === 1 ? 1 : photos.length <= 4 ? 2 : 3;
      const rows = Math.ceil(photos.length / cols);
      const cw = (w - margin * 2 - gap * (cols - 1)) / cols;
      const ch = (h - margin * 2 - gap * (rows - 1)) / rows;
      photos.forEach((photo, i) => {
        rects.push({ x: margin + (i % cols) * (cw + gap), y: margin + Math.floor(i / cols) * (ch + gap), w: cw, h: ch });
      });
    } else if (state.dump.layout === "editorial") {
      rects.push({ x: margin, y: margin, w: w - margin * 2, h: h * .58 - margin });
      const bottomY = h * .58 + gap * .25;
      const cols = Math.max(1, photos.length - 1);
      const cw = (w - margin * 2 - gap * (cols - 1)) / cols;
      for (let i = 1; i < photos.length; i++) {
        rects.push({ x: margin + (i - 1) * (cw + gap), y: bottomY, w: cw, h: h - bottomY - margin });
      }
    } else if (state.dump.layout === "scrapbook") {
      photos.forEach((photo, i) => {
        const pw = i === 0 ? w * .48 : w * .34;
        const ph = h * .30;
        const x = i === 0 ? margin : margin + ((i - 1) % 2) * (w * .46);
        const y = i === 0 ? margin : margin + Math.floor((i - 1) / 2) * (h * .30);
        rects.push({ x, y, w: pw, h: ph });
      });
    } else {
      photos.forEach((photo, i) => {
        const spread = Math.min(w * .22, i * (gap * 2));
        rects.push({ x: margin + spread * .5, y: margin + spread * .5,
          w: w - margin * 2 - spread, h: h - margin * 2 - spread });
      });
    }
    return rects;
  }

  function drawDumpCanvas(canvas) {
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    ctx.fillStyle = state.dump.background; ctx.fillRect(0, 0, w, h);
    const gap = state.dump.gap * 4, margin = state.dump.margin * 4;
    const photos = state.dump.photos;
    if (!photos.length) {
      ctx.fillStyle = "#827a77"; ctx.textAlign = "center"; ctx.font = "28px 'DM Mono', monospace";
      ctx.fillText("adicione suas fotos", w / 2, h / 2); return;
    }

    const rects = getDumpRects(w, h);
    if (state.dump.layout === "scrapbook") {
      photos.forEach((photo, i) => {
        const angle = (i % 5 - 2) * .035;
        const rect = rects[i];
        const pw = rect.w, ph = rect.h;
        const x = rect.x, y = rect.y;
        ctx.save(); ctx.translate(x + pw / 2, y + ph / 2); ctx.rotate(angle);
        ctx.translate(-pw / 2, -ph / 2);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-10, -10, pw + 20, ph + 20);
        coverDumpImage(ctx, photo, 0, 0, pw, ph);
        ctx.restore();
      });
    } else {
      rects.forEach((rect, i) => coverDumpImage(ctx, photos[i], rect.x, rect.y, rect.w, rect.h));
    }
  }

  function renderDump() {
    const host = $("#dump-photos"); host.innerHTML = "";
    const photo = state.dump.photos[state.dump.selected];
    const size = photo ? photo.size || 100 : 100;
    const zoom = photo ? Math.round((photo.zoom || 1) * 100) : 100;
    const offsetX = photo ? photo.offsetX || 0 : 0;
    const offsetY = photo ? photo.offsetY || 0 : 0;
    $("#dump-photo-size").value = String(size);
    $("#dump-photo-zoom").value = String(zoom);
    $("#dump-photo-x").value = String(offsetX);
    $("#dump-photo-y").value = String(offsetY);
    $("#dump-photo-size-value").textContent = `${size}%`;
    $("#dump-photo-zoom-value").textContent = `${zoom}%`;
    $("#dump-photo-x-value").textContent = `${offsetX}%`;
    $("#dump-photo-y-value").textContent = `${offsetY}%`;
    $("#dump-replace").disabled = !photo;
    $("#dump-remove").disabled = !photo;
    $("#dump-left").disabled = !photo || state.dump.selected === 0;
    $("#dump-right").disabled = !photo || state.dump.selected === state.dump.photos.length - 1;
    state.dump.photos.forEach((photo, index) => {
      const preview = document.createElement("canvas");
      preview.width = 160; preview.height = 160;
      const previewCtx = preview.getContext("2d");
      const iw = photo.image.naturalWidth || photo.image.width, ih = photo.image.naturalHeight || photo.image.height;
      const scale = Math.max(preview.width / iw, preview.height / ih);
      previewCtx.drawImage(photo.image, (preview.width - iw * scale) / 2, (preview.height - ih * scale) / 2, iw * scale, ih * scale);
      const thumb = document.createElement("img");
      thumb.className = `dump-photo${state.dump.selected === index ? " selected" : ""}`;
      thumb.draggable = true; thumb.alt = `foto ${index + 1}`; thumb.src = preview.toDataURL("image/jpeg", .8);
      thumb.addEventListener("click", () => { state.dump.selected = index; renderDump(); });
      thumb.addEventListener("dragstart", () => { state.dump.selected = index; thumb.classList.add("dragging"); });
      thumb.addEventListener("dragend", () => thumb.classList.remove("dragging"));
      thumb.addEventListener("dragover", (event) => event.preventDefault());
      thumb.addEventListener("drop", (event) => {
        event.preventDefault();
        const from = state.dump.selected;
        if (from === index) return;
        const [moved] = state.dump.photos.splice(from, 1);
        state.dump.photos.splice(index, 0, moved); state.dump.selected = index;
        renderDump(); scheduleSave();
      });
      host.appendChild(thumb);
    });
    const canvas = $("#dump-canvas");
    canvas.width = 1080; canvas.height = 1350;
    drawDumpCanvas(canvas);
  }

  let dumpDrag = null;
  $("#dump-canvas").addEventListener("pointerdown", (event) => {
    if (!state.dump.photos.length) return;
    const canvas = $("#dump-canvas"), rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const frames = getDumpRects(canvas.width, canvas.height);
    let hit = -1;
    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      if (x >= frame.x && x <= frame.x + frame.w && y >= frame.y && y <= frame.y + frame.h) { hit = i; break; }
    }
    if (hit < 0) return;
    state.dump.selected = hit;
    dumpDrag = { x, y };
    canvas.setPointerCapture(event.pointerId);
    renderDump();
  });
  $("#dump-canvas").addEventListener("pointermove", (event) => {
    if (!dumpDrag) return;
    const canvas = $("#dump-canvas"), rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const photo = state.dump.photos[state.dump.selected];
    const frame = getDumpRects(canvas.width, canvas.height)[state.dump.selected];
    if (!photo || !frame) return;
    photo.offsetX = Math.max(-50, Math.min(50, (photo.offsetX || 0) + (x - dumpDrag.x) / frame.w * 100));
    photo.offsetY = Math.max(-50, Math.min(50, (photo.offsetY || 0) + (y - dumpDrag.y) / frame.h * 100));
    dumpDrag = { x, y };
    drawDumpCanvas(canvas);
  });
  ["pointerup", "pointercancel"].forEach((name) => $("#dump-canvas").addEventListener(name, () => {
    if (!dumpDrag) return;
    dumpDrag = null;
    renderDump();
    scheduleSave();
  }));

  function blobFromCanvas(canvas, type) {
    const mimeType = type || "image/png";
    return new Promise((resolve, reject) => canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error(`Não foi possível gerar o arquivo ${mimeType === "image/jpeg" ? "JPEG" : "PNG"}.`)),
      mimeType, mimeType === "image/jpeg" ? .94 : undefined
    ));
  }
  async function createZip(files) {
    const encoder = new TextEncoder(), chunks = [], directory = [];
    let offset = 0;
    const crc32 = (bytes) => {
      let crc = -1;
      for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      return (crc ^ -1) >>> 0;
    };
    const join = (parts) => {
      const size = parts.reduce((total, part) => total + part.length, 0);
      const result = new Uint8Array(size); let cursor = 0;
      parts.forEach((part) => { result.set(part, cursor); cursor += part.length; });
      return result;
    };
    const header = (length) => new Uint8Array(length);
    for (const file of files) {
      const name = encoder.encode(file.name), data = new Uint8Array(await file.blob.arrayBuffer()), crc = crc32(data);
      const local = header(30 + name.length), localView = new DataView(local.buffer);
      localView.setUint32(0, 0x04034b50, true); localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true); localView.setUint32(14, crc, true);
      localView.setUint32(18, data.length, true); localView.setUint32(22, data.length, true);
      localView.setUint16(26, name.length, true); local.set(name, 30);
      chunks.push(local, data);
      const entry = header(46 + name.length), view = new DataView(entry.buffer);
      view.setUint32(0, 0x02014b50, true); view.setUint16(4, 20, true); view.setUint16(6, 20, true);
      view.setUint16(8, 0x0800, true); view.setUint32(16, crc, true);
      view.setUint32(20, data.length, true); view.setUint32(24, data.length, true);
      view.setUint16(28, name.length, true); view.setUint32(42, offset, true); entry.set(name, 46);
      directory.push(entry); offset += local.length + data.length;
    }
    const central = join(directory), end = header(22), endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true); endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true); endView.setUint32(12, central.length, true);
    endView.setUint32(16, offset, true);
    return new Blob([...chunks, central, end], { type: "application/zip" });
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob), anchor = document.createElement("a");
    anchor.href = url; anchor.download = filename; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  }
  async function renderExportCanvas(sliceIndex) {
    const templateItem = templateById[state.template];
    const slideWidth = templateItem && templateItem.slideWidth ? templateItem.slideWidth : BASE_W;
    const width = state.count * slideWidth;
    const height = state.ratio === "portrait" ? 1350 : state.ratio === "landscape" ? 1000 : 1080;
    const full = document.createElement("canvas"); full.width = width; full.height = height;
    drawStudio(full.getContext("2d"), width, height, true);
    if (sliceIndex === undefined) return full;
    const panel = document.createElement("canvas"); panel.width = slideWidth; panel.height = height;
    panel.getContext("2d").drawImage(full, sliceIndex * slideWidth, 0, slideWidth, height, 0, 0, slideWidth, height);
    return panel;
  }
  async function saveStudioSlices(zipOnly) {
    const status = "#export-status";
    try {
      setStatus(status, "preparando seus arquivos…");
      const files = [];
      for (let i = 0; i < state.count; i++) {
        const canvas = await renderExportCanvas(i), blob = await blobFromCanvas(canvas, state.exportFormat);
        const extension = state.exportFormat === "image/jpeg" ? "jpg" : "png";
        const name = `dump-${String(i + 1).padStart(2, "0")}.${extension}`;
        files.push({ name, blob });
        if (!zipOnly) downloadBlob(blob, name);
      }
      if (zipOnly) downloadBlob(await createZip(files), "dump-carrossel.zip");
      setStatus(status, zipOnly ? "arquivo compactado pronto para baixar." : `lâminas exportadas em ${state.exportFormat === "image/jpeg" ? "JPEG" : "PNG"}, na resolução máxima.`);
    } catch (error) { setStatus(status, error.message); }
  }
  async function saveSlicer() {
    try {
      if (!state.slicer.image) throw new Error("Escolha uma imagem antes de salvar.");
      setStatus("#slicer-status", "preparando seus PNGs…");
      const files = [], height = state.slicer.ratio === "portrait" ? 1350 : 1080;
      const full = document.createElement("canvas"); full.width = state.slicer.count * 1080; full.height = height;
      const ctx = full.getContext("2d"), s = state.slicer;
      const scale = Math.max(full.width / s.image.width, height / s.image.height) * s.zoom;
      const dw = s.image.width * scale, dh = s.image.height * scale;
      ctx.drawImage(s.image, (full.width - dw) / 2 + s.panX * (1080 / 800), (height - dh) / 2 + s.panY * (1080 / 800), dw, dh);
      for (let i = 0; i < s.count; i++) {
        const panel = document.createElement("canvas"); panel.width = 1080; panel.height = height;
        panel.getContext("2d").drawImage(full, i * 1080, 0, 1080, height, 0, 0, 1080, height);
        const blob = await blobFromCanvas(panel), name = `dump-${String(i + 1).padStart(2, "0")}.png`;
        files.push({ name, blob }); downloadBlob(blob, name);
      }
      downloadBlob(await createZip(files), "dump-fatiado.zip");
      setStatus("#slicer-status", "lâminas PNG e ZIP exportados.");
    } catch (error) { setStatus("#slicer-status", error.message); }
  }

  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
    state.mode = tab.dataset.mode;
    document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
    $("#studio-panel").hidden = state.mode !== "studio";
    $("#slicer-panel").hidden = state.mode !== "slicer";
    $("#dump-panel").hidden = state.mode !== "dump";
    if (state.mode === "slicer") renderSlicer();
    if (state.mode === "dump") renderDump();
    scheduleSave();
  }));
  document.querySelectorAll(".tool-tab").forEach((tab) => tab.addEventListener("click", () => {
    document.querySelectorAll(".tool-tab").forEach((item) => item.classList.toggle("active", item === tab));
    document.querySelectorAll(".tool-panel").forEach((panel) => {
      const active = panel.dataset.panel === tab.dataset.tool;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
  }));
  $("#slide-count").addEventListener("change", (event) => { state.count = Number(event.target.value); renderPhotoSlots(); resizeStudioCanvas(); });
  $("#aspect-ratio").addEventListener("change", (event) => { state.ratio = event.target.value; resizeStudioCanvas(); });
  $("#background-color").addEventListener("input", (event) => { state.background = event.target.value; state.backgroundTouched = true; resizeStudioCanvas(); });
  $("#accent-color").addEventListener("input", (event) => { state.accentColor = event.target.value; state.accentTouched = true; resizeStudioCanvas(); });
  $("#export-format").addEventListener("change", (event) => { state.exportFormat = event.target.value; scheduleSave(); });
  $("#shape-select").addEventListener("change", (event) => { state.shape = event.target.value; resizeStudioCanvas(); });
  $("#cutout-color").addEventListener("input", (event) => { state.cutoutColor = event.target.value; resizeStudioCanvas(); });
  $("#cutout-mode-toggle").addEventListener("click", () => {
    state.cutoutColorMode = !state.cutoutColorMode;
    updateTemplateControls();
    resizeStudioCanvas();
  });
  $("#decor-opacity").addEventListener("input", (event) => { state.decorOpacity = Number(event.target.value); resizeStudioCanvas(); });
  $("#decor-scale").addEventListener("input", (event) => {
    state.decorScale = Number(event.target.value); $("#decor-scale-value").textContent = `${state.decorScale}%`; resizeStudioCanvas();
  });
  $("#reset-decoration").addEventListener("click", () => {
    state.decorOpacity = 100; state.decorScale = 100;
    $("#decor-opacity").value = "100"; $("#decor-scale").value = "100";
    $("#decor-scale-value").textContent = "100%";
    resizeStudioCanvas();
  });
  $("#feed-guides").addEventListener("change", (event) => { state.feedGuides = event.target.checked; resizeStudioCanvas(); });
  $("#pattern-background").addEventListener("change", (event) => { state.patternBackground = event.target.value; resizeStudioCanvas(); });
  $("#pattern-emoji").addEventListener("input", (event) => { state.patternEmoji = event.target.value; resizeStudioCanvas(); });
  $("#pattern-color").addEventListener("input", (event) => { state.patternColor = event.target.value; resizeStudioCanvas(); });
  $("#pattern-solid-color").addEventListener("input", (event) => { state.patternSolidColor = event.target.value; resizeStudioCanvas(); });
  $("#pattern-second-color").addEventListener("input", (event) => { state.patternSecondColor = event.target.value; resizeStudioCanvas(); });
  $("#shadow-strength").addEventListener("input", (event) => {
    state.shadowStrength = Number(event.target.value);
    $("#shadow-value").textContent = `${state.shadowStrength}%`;
    resizeStudioCanvas();
  });
  $("#font-select").addEventListener("change", (event) => { state.font = event.target.value; resizeStudioCanvas(); });
  $("#zoom-slider").addEventListener("input", (event) => setStudioZoom(event.target.value));
  $("#photo-rotation").addEventListener("input", (event) => {
    const photo = state.photos[state.selectedSlot]; if (!photo) return;
    photo.rotation = Number(event.target.value);
    $("#rotation-value").textContent = `${photo.rotation}°`;
    resizeStudioCanvas();
  });
  $("#photo-radius").addEventListener("input", (event) => {
    const photo = state.photos[state.selectedSlot]; if (!photo) return;
    photo.radius = Number(event.target.value);
    $("#radius-value").textContent = `${photo.radius}%`;
    resizeStudioCanvas();
  });
  $("#photo-mirror").addEventListener("change", (event) => {
    const photo = state.photos[state.selectedSlot]; if (!photo) return;
    photo.mirror = event.target.checked; resizeStudioCanvas();
  });
  $("#photo-filter").addEventListener("change", (event) => {
    const photo = state.photos[state.selectedSlot]; if (!photo) return;
    photo.filter = event.target.value; resizeStudioCanvas();
  });
  $("#remove-photo").addEventListener("click", () => {
    if (!state.photos[state.selectedSlot]) return;
    delete state.photos[state.selectedSlot];
    renderPhotoSlots(); updatePhotoControls(); resizeStudioCanvas();
  });
  document.querySelectorAll(".nudge-button").forEach((button) => button.addEventListener("click", () => {
    const placement = state.photos[state.selectedSlot];
    if (!placement) { setStatus("#export-status", "Escolha uma foto antes de ajustar a posição."); return; }
    const [dx, dy] = button.dataset.nudge.split(",").map(Number);
    const viewport = selectedViewport();
    const scale = Math.max(viewport.width / placement.image.width, viewport.height / placement.image.height) * placement.zoom;
    const exportStep = 2 * BASE_W / 1080;
    placement.panX = Math.max(-.8, Math.min(.8, placement.panX + dx * exportStep / (placement.image.width * scale)));
    placement.panY = Math.max(-.8, Math.min(.8, placement.panY + dy * exportStep / (placement.image.height * scale)));
    resizeStudioCanvas();
  }));
  $("#add-text").addEventListener("click", () => {
    state.textLayers.push({ text: "seu texto aqui", x: 80, y: baseHeight() * .7, size: 38, font: state.font, color: "#181818", opacity: 100, rotation: 0, visible: true });
    setupTextLayers(); resizeStudioCanvas();
  });
  $("#photo-input").addEventListener("change", async (event) => {
    const file = event.target.files[0]; event.target.value = ""; if (!file) return;
    try {
      const image = await imageFromFile(file);
      state.photos[pendingSlot] = { image, zoom: 1, panX: 0, panY: 0, rotation: 0, mirror: false, radius: 0, filter: "color", offsetX: 0, offsetY: 0 };
      state.selectedSlot = pendingSlot; updatePhotoControls(); setStudioZoom(1);
      renderPhotoSlots();
    } catch (error) { setStatus("#export-status", error.message); }
  });
  $("#overlay-input").addEventListener("change", async (event) => {
    const file = event.target.files[0]; event.target.value = ""; if (!file) return;
    try { state.overlay = await imageFromFile(file); $("#overlay-status").textContent = file.name; resizeStudioCanvas(); }
    catch (error) { $("#overlay-status").textContent = error.message; }
  });
  $("#save-slices").addEventListener("click", () => saveStudioSlices(false));
  $("#save-zip").addEventListener("click", () => saveStudioSlices(true));
  $("#save-whole").addEventListener("click", async () => {
    try {
      const extension = state.exportFormat === "image/jpeg" ? "jpg" : "png";
      setStatus("#export-status", "montando o panorama…");
      downloadBlob(await blobFromCanvas(await renderExportCanvas(), state.exportFormat), `dump-inteiro.${extension}`);
      setStatus("#export-status", `panorama exportado em ${state.exportFormat === "image/jpeg" ? "JPEG" : "PNG"}.`);
    } catch (error) { setStatus("#export-status", error.message); }
  });

  $("#slicer-input").addEventListener("change", async (event) => {
    const file = event.target.files[0]; event.target.value = ""; if (!file) return;
    try { state.slicer.image = await imageFromFile(file); state.slicer.panX = 0; state.slicer.panY = 0; state.slicer.zoom = 1; $("#slicer-zoom").value = "1"; renderSlicer(); }
    catch (error) { setStatus("#slicer-status", error.message); }
  });
  $("#slicer-count").addEventListener("change", (event) => { state.slicer.count = Number(event.target.value); renderSlicer(); });
  $("#slicer-ratio").addEventListener("change", (event) => { state.slicer.ratio = event.target.value; renderSlicer(); });
  $("#slicer-zoom").addEventListener("input", (event) => { state.slicer.zoom = Number(event.target.value); renderSlicer(); });
  $("#slicer-save").addEventListener("click", saveSlicer);

  $("#dump-input").addEventListener("change", async (event) => {
    const files = Array.from(event.target.files || []); event.target.value = "";
    if (!files.length) return;
    const available = Math.max(0, 6 - state.dump.photos.length);
    if (!available) { setStatus("#dump-status", "limite de 6 fotos atingido."); return; }
    try {
      for (const file of files.slice(0, available)) {
        const image = await imageFromFile(file);
        state.dump.photos.push({ image, panX: 0, panY: 0, zoom: 1, size: 100, offsetX: 0, offsetY: 0 });
      }
      state.dump.selected = state.dump.photos.length - 1;
      renderDump(); scheduleSave();
      setStatus("#dump-status", `${state.dump.photos.length} fotos no mosaico${files.length > available ? " · limite de 6 fotos" : ""}.`);
    } catch (error) { setStatus("#dump-status", error.message); }
  });
  $("#dump-layout").addEventListener("change", (event) => { state.dump.layout = event.target.value; renderDump(); scheduleSave(); });
  $("#dump-background").addEventListener("input", (event) => { state.dump.background = event.target.value; renderDump(); scheduleSave(); });
  $("#dump-gap").addEventListener("input", (event) => { state.dump.gap = Number(event.target.value); renderDump(); scheduleSave(); });
  $("#dump-margin").addEventListener("input", (event) => { state.dump.margin = Number(event.target.value); renderDump(); scheduleSave(); });
  $("#dump-radius").addEventListener("input", (event) => { state.dump.radius = Number(event.target.value); renderDump(); scheduleSave(); });
  $("#dump-photo-size").addEventListener("input", (event) => {
    const photo = state.dump.photos[state.dump.selected];
    if (!photo) return;
    photo.size = Number(event.target.value); renderDump(); scheduleSave();
  });
  $("#dump-photo-zoom").addEventListener("input", (event) => {
    const photo = state.dump.photos[state.dump.selected];
    if (!photo) return;
    photo.zoom = Number(event.target.value) / 100; renderDump(); scheduleSave();
  });
  $("#dump-photo-x").addEventListener("input", (event) => {
    const photo = state.dump.photos[state.dump.selected];
    if (!photo) return;
    photo.offsetX = Number(event.target.value); renderDump(); scheduleSave();
  });
  $("#dump-photo-y").addEventListener("input", (event) => {
    const photo = state.dump.photos[state.dump.selected];
    if (!photo) return;
    photo.offsetY = Number(event.target.value); renderDump(); scheduleSave();
  });
  $("#dump-replace").addEventListener("click", () => {
    if (state.dump.photos[state.dump.selected]) $("#dump-replace-input").click();
  });
  $("#dump-replace-input").addEventListener("change", async (event) => {
    const file = event.target.files[0]; event.target.value = "";
    if (!file || !state.dump.photos[state.dump.selected]) return;
    try {
      const image = await imageFromFile(file);
      const old = state.dump.photos[state.dump.selected];
      state.dump.photos[state.dump.selected] = { ...old, image, panX: 0, panY: 0, zoom: 1 };
      renderDump(); scheduleSave();
      setStatus("#dump-status", "Foto substituída sem alterar os ajustes.");
    } catch (error) { setStatus("#dump-status", error.message); }
  });
  $("#dump-remove").addEventListener("click", () => {
    if (!state.dump.photos[state.dump.selected]) return;
    state.dump.photos.splice(state.dump.selected, 1);
    state.dump.selected = Math.max(0, state.dump.selected - 1);
    renderDump(); scheduleSave();
  });
  $("#dump-left").addEventListener("click", () => {
    const index = state.dump.selected;
    if (index <= 0) return;
    [state.dump.photos[index - 1], state.dump.photos[index]] = [state.dump.photos[index], state.dump.photos[index - 1]];
    state.dump.selected = index - 1; renderDump(); scheduleSave();
  });
  $("#dump-right").addEventListener("click", () => {
    const index = state.dump.selected;
    if (index >= state.dump.photos.length - 1) return;
    [state.dump.photos[index], state.dump.photos[index + 1]] = [state.dump.photos[index + 1], state.dump.photos[index]];
    state.dump.selected = index + 1; renderDump(); scheduleSave();
  });
  $("#dump-export").addEventListener("click", async () => {
    try {
      if (state.dump.photos.length < 2) throw new Error("adicione pelo menos 2 fotos.");
      setStatus("#dump-status", "exportando o dump…");
      const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1350;
      drawDumpCanvas(canvas);
      downloadBlob(await blobFromCanvas(canvas), "dump-montado.png");
      setStatus("#dump-status", "dump exportado em PNG 1080×1350.");
    } catch (error) { setStatus("#dump-status", error.message); }
  });

  $("#clear-project").addEventListener("click", async () => {
    if (!window.confirm("limpar o projeto salvo neste dispositivo?")) return;
    try {
      await storeRequest("readwrite", (store) => store.delete(DB_KEY));
      Object.assign(state, {
        mode: "studio", template: "free", count: 3, ratio: "portrait", background: "#ffffff",
        headline: "meu pequeno caos", caption: "um ano em pedaços", font: "serif",
        shape: "star", photos: {}, overlay: null, textLayers: [], selectedSlot: 0, feedGuides: false,
        projectVersion: 2, decorOpacity: 100, decorScale: 100,
        cutoutColor: "#E2D4F0", cutoutColorMode: false,
        templateTexts: {}, accentColor: "#ff1e8a", accentTouched: false, backgroundTouched: false, patternBackground: "stripes",
        patternEmoji: "🎀", patternColor: "#e2a8bf", patternSolidColor: "#f7d6e6",
        patternSecondColor: "#e0f4ff", shadowStrength: 65, visionOrder: [], exportFormat: "image/png",
        dump: { photos: [], layout: "side", background: "#faf7f5", gap: 24, margin: 56, radius: 12, selected: 0 },
        slicer: { image: null, zoom: 1, panX: 0, panY: 0, count: 3, ratio: "portrait" }
      });
      $("#slide-count").value = "3"; $("#aspect-ratio").value = "portrait";
      $("#background-color").value = "#ffffff"; $("#shape-select").value = "star";
      $("#accent-color").value = "#ff1e8a";
      $("#export-format").value = "image/png";
      $("#cutout-color").value = "#E2D4F0";
      $("#decor-opacity").value = "100"; $("#decor-scale").value = "100";
      $("#feed-guides").checked = false; $("#font-select").value = "serif";
      $("#slicer-count").value = "3"; $("#slicer-ratio").value = "portrait"; $("#slicer-zoom").value = "1";
      $("#zoom-slider").value = "1"; $("#zoom-value").textContent = "1.0×";
      $("#dump-layout").value = "side"; $("#dump-background").value = "#faf7f5";
      $("#dump-gap").value = "24"; $("#dump-margin").value = "56"; $("#dump-radius").value = "12";
      $("#template-text-fields").dataset.signature = "";
      $("#overlay-status").textContent = "nenhuma sobreposição";
      $("#current-template-title").textContent = "Livre";
      document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item.dataset.mode === "studio"));
      $("#studio-panel").hidden = false; $("#slicer-panel").hidden = true;
      $("#dump-panel").hidden = true;
      renderTemplates(); renderPhotoSlots(); updateTemplateControls(); setupTextLayers(); resizeStudioCanvas(); renderSlicer(); renderDump();
      setStatus("#autosave-status", "projeto limpo neste dispositivo.");
    } catch (error) {
      setStatus("#autosave-status", `não foi possível limpar: ${error.message}`);
    }
  });

  window.addEventListener("resize", () => { resizeStudioCanvas(); renderSlicer(); if (state.mode === "dump") renderDump(); });
  async function initialize() {
    await restoreProject();
    hydrating = false;
    $("#slide-count").value = String(state.count);
    $("#aspect-ratio").value = state.ratio;
    $("#background-color").value = state.background;
    $("#accent-color").value = state.accentColor;
    $("#export-format").value = state.exportFormat;
    $("#shape-select").value = state.shape;
    $("#cutout-color").value = state.cutoutColor;
    $("#decor-opacity").value = String(state.decorOpacity);
    $("#decor-scale").value = String(state.decorScale);
    $("#feed-guides").checked = state.feedGuides;
    $("#font-select").value = state.font;
    updateTemplateControls();
    $("#slicer-count").value = String(state.slicer.count);
    $("#slicer-ratio").value = state.slicer.ratio;
    $("#slicer-zoom").value = String(state.slicer.zoom);
    $("#dump-layout").value = state.dump.layout;
    $("#dump-background").value = state.dump.background;
    $("#dump-gap").value = String(state.dump.gap);
    $("#dump-margin").value = String(state.dump.margin);
    $("#dump-radius").value = String(state.dump.radius);
    updatePhotoControls();
    $("#current-template-title").textContent = templateById[state.template].name;
    $("#overlay-status").textContent = state.overlay ? "sobreposição restaurada ✓" : "nenhuma sobreposição";
    document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item.dataset.mode === state.mode));
    $("#studio-panel").hidden = state.mode !== "studio";
    $("#slicer-panel").hidden = state.mode !== "slicer";
    $("#dump-panel").hidden = state.mode !== "dump";
    renderTemplates(); renderPhotoSlots(); setupTextLayers(); resizeStudioCanvas(); renderSlicer(); renderDump();
  }
  initialize();
})();
