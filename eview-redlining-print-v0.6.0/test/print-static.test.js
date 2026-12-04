"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const script = fs.readFileSync(path.join(__dirname, "../print/print.js"), "utf8");
const styles = fs.readFileSync(path.join(__dirname, "../print/print.css"), "utf8");

assert.ok(!script.includes('document.createElement("footer")'), "The extension must not add a page footer");
assert.ok(styles.includes("@page { size: A4 landscape; margin: 0; }"), "Printing must default to A4 landscape");
assert.ok(styles.includes("object-fit: contain"), "Every drawing must remain fully visible");
assert.ok(styles.includes("padding: 2mm"), "The print sheet must use the compact print safety margin");
assert.ok(script.includes("function trimQuietMargins(sourceCanvas)"), "Viewer whitespace must be trimmed before printing (screenshot fallback)");
assert.ok(script.includes('resolve(trimQuietMargins(canvas).toDataURL("image/png"))'), "The trimmed source pixels must feed the raster fallback image");

// Vektor-Druck: scharfe Inline-SVG-Zeichnung bevorzugen, Screenshot nur als Rückfall.
assert.ok(script.includes("function renderVectorDrawing(capture)"), "Captured drawings must be rendered as sharp inline SVG when available");
assert.ok(script.includes("new DOMParser().parseFromString(capture.svg"), "The stored drawing SVG must be parsed for inline printing");
assert.ok(script.includes('preserveAspectRatio", "xMidYMid meet"'), "The vector drawing must keep aspect ratio and stay fully visible");
assert.ok(styles.includes(".sheet .drawing-svg svg"), "The inline drawing SVG must fill the A4 sheet");
const vectorFirst = script.indexOf("const vector = renderVectorDrawing(capture)");
const rasterFallback = script.indexOf("image.src = await cropScreenshot(capture)", vectorFirst);
assert.ok(vectorFirst >= 0 && rasterFallback > vectorFirst, "Vector output must be preferred, screenshot only as a fallback");

console.log("OK: Vector-first A4 landscape print layout with margin-trimmed raster fallback");
