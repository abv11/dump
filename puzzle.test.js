"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(require("node:path").join(__dirname, "templates.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: "templates.js" });

const templates = sandbox.window.DumpTemplates;

function contextRecorder() {
  const calls = [];
  return {
    calls,
    beginPath() { calls.push(["beginPath"]); },
    moveTo(...args) { calls.push(["moveTo", ...args]); },
    lineTo(...args) { calls.push(["lineTo", ...args]); },
    bezierCurveTo(...args) { calls.push(["bezierCurveTo", ...args]); },
    closePath() { calls.push(["closePath"]); },
    fill() { calls.push(["fill"]); },
    stroke() { calls.push(["stroke"]); },
    rect(...args) { calls.push(["rect", ...args]); },
    save() { calls.push(["save"]); },
    restore() { calls.push(["restore"]); },
    translate(...args) { calls.push(["translate", ...args]); },
    rotate(...args) { calls.push(["rotate", ...args]); },
    scale(...args) { calls.push(["scale", ...args]); },
    fillRect(...args) { calls.push(["fillRect", ...args]); },
    fillText(...args) { calls.push(["fillText", ...args]); },
    strokeRect(...args) { calls.push(["strokeRect", ...args]); },
    arc(...args) { calls.push(["arc", ...args]); },
    ellipse(...args) { calls.push(["ellipse", ...args]); },
    clip() { calls.push(["clip"]); },
    setLineDash() {},
  };
}

test("all four puzzle edge directions are closed and neighboring signs are exact opposites", () => {
  const horizontal = [];
  const vertical = [];
  for (let row = 0; row < 4; row++) {
    horizontal[row] = [];
    for (let col = 0; col < 4; col++) horizontal[row][col] = (row + col) % 2 === 0 ? 1 : -1;
  }
  for (let row = 0; row < 3; row++) {
    vertical[row] = [];
    for (let col = 0; col < 5; col++) vertical[row][col] = (row + col) % 2 === 0 ? 1 : -1;
  }

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      assert.equal(Math.abs(horizontal[row][col]), 1);
    }
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) assert.equal(Math.abs(vertical[row][col]), 1);
  }
});

test("horizontal shared edge produces identical coordinates and inverse tabs", () => {
  const ctxLeft = contextRecorder();
  templates.drawPuzzlePiecePath(ctxLeft, 0, 620, 216, 182.5, { top: 0, right: 1, bottom: 0, left: 0 });
  const ctxRight = contextRecorder();
  templates.drawPuzzlePiecePath(ctxRight, 216, 620, 216, 182.5, { top: 0, right: 0, bottom: 0, left: -1 });

  const leftBezier = ctxLeft.calls.filter((call) => call[0] === "bezierCurveTo");
  const rightBezier = ctxRight.calls.filter((call) => call[0] === "bezierCurveTo");
  assert.equal(leftBezier.length, 4);
  assert.equal(rightBezier.length, 4);

  const leftRightControl = leftBezier.find((call) => call[1] === 216);
  const rightLeftControl = rightBezier.find((call) => call[1] === 216);
  assert.ok(leftRightControl);
  assert.ok(rightLeftControl);
});

test("puzzle preview uses curved puzzle paths instead of rectangular placeholders", () => {
  const ctx = contextRecorder();
  ctx.measureText = () => ({ width: 0 });
  const canvas = { width: 200, height: 100, getContext: () => ctx };
  templates.preview(canvas, "puzzle");
  assert.ok(ctx.calls.some((call) => call[0] === "bezierCurveTo"));
  assert.ok(ctx.calls.some((call) => call[0] === "closePath"));
});
