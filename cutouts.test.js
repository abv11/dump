"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "templates.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: "templates.js" });
const templates = sandbox.window.DumpTemplates;

function drawCutouts({ firstPhoto = true, secondPhoto = false, colorMode = false } = {}) {
  const calls = { fillRects: [], photos: [], clips: 0, fills: 0 };
  const ctx = {
    fillStyle: "",
    beginPath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {},
    closePath() {},
    fill() { calls.fills++; },
    fillRect(...args) { calls.fillRects.push([this.fillStyle, ...args]); },
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    clip() { calls.clips++; }
  };
  templates.draw(ctx, "cutouts", {
    decorOpacity: 1,
    decorScale: 1,
    shape: "star",
    cutoutColor: "#123456",
    cutoutColorMode: colorMode,
    hasPhoto(slot) { return (slot === 0 && firstPhoto) || (slot === 1 && secondPhoto); },
    photo(slot, ...rect) { calls.photos.push([slot, ...rect]); }
  });
  return calls;
}

test("cutouts use a solid top and bottom shapes when no second photo is loaded", () => {
  const calls = drawCutouts();

  assert.ok(calls.fillRects.some((call) => call[0] === "#123456" && call[1] === 0 && call[2] === 0 && call[3] === 1080 && call[4] === 675));
  assert.ok(calls.photos.some((call) => call[0] === 0 && call[1] === 0 && call[2] === 675 && call[3] === 1080 && call[4] === 675));
  assert.equal(calls.photos.length, 15);
  assert.equal(calls.clips, 14);
  assert.equal(calls.fills, 14);
});

test("cutouts keep the crossed-photo layout when a second photo is loaded", () => {
  const calls = drawCutouts({ secondPhoto: true });

  assert.deepEqual(calls.photos.slice(0, 2), [
    [0, 0, 0, 1080, 675],
    [1, 0, 675, 1080, 675]
  ]);
  assert.equal(calls.photos.filter((call) => call[0] === 0).length, 15);
  assert.equal(calls.photos.filter((call) => call[0] === 1).length, 15);
  assert.equal(calls.clips, 28);
  assert.equal(calls.fills, 0);
});

test("cutouts use the solid layout when color mode is forced", () => {
  const calls = drawCutouts({ secondPhoto: true, colorMode: true });

  assert.equal(calls.photos.every((call) => call[0] === 0), true);
  assert.equal(calls.clips, 14);
  assert.equal(calls.fills, 14);
});

test("cutouts do not use the crossed-photo layout unless both photos are loaded", () => {
  const calls = drawCutouts({ firstPhoto: false, secondPhoto: true });

  assert.equal(calls.photos.every((call) => call[0] === 0), true);
  assert.equal(calls.clips, 14);
  assert.equal(calls.fills, 14);
});
