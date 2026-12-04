"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const html = fs.readFileSync(path.join(__dirname, "../popup/popup.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "../popup/popup.css"), "utf8");
const js = fs.readFileSync(path.join(__dirname, "../popup/popup.js"), "utf8");

// Status-Auswahl liegt oben in einem aufklappbaren Auswahlfenster.
assert.ok(html.includes('id="statusMenu"'), "Status selection must be a compact popover at the top");
assert.ok(html.includes('id="statusSummary"'), "The status popover must show the current selection");
for (const status of ["review", "draft", "confirmed", "completed", "rejected"]) {
  assert.ok(html.includes(`value="${status}"`), `Status ${status} must be selectable in the popover`);
}

// Die manuelle Ladezeit-Einstellung ist entfernt (jetzt automatisch).
assert.ok(!html.includes('id="timingMode"'), "The manual loading-time selector must be removed");
assert.ok(!js.includes("timingMode"), "The popup script must not reference the removed timing setting");
assert.ok(js.includes("function updateStatusSummary()"), "The popup must summarize the chosen statuses");

// „Aktuelle Seite" liegt oben (vor dem Suchlauf-Knopf), damit man nicht scrollen muss.
const captureIndex = html.indexOf('id="capture"');
const scanIndex = html.indexOf('id="scan"');
const printIndex = html.indexOf('id="print"');
assert.ok(captureIndex >= 0 && scanIndex >= 0 && captureIndex < scanIndex, "The capture-current button must sit at the top, before the scan button");
assert.ok(html.includes('class="quick-actions"'), "The capture-current button must sit in the top quick-action bar");
// Der grüne Druck-Knopf liegt ganz unten (nach dem Suchlauf-Knopf).
assert.ok(printIndex > scanIndex, "The green print button must sit at the very bottom, after the scan button");

// Druck-Knopf: eigene Farbe + Drucker-Piktogramm.
assert.ok(/id="print"[^>]*class="print"|class="print"[^>]*id="print"/.test(html), "The print button must use its own colored style");
const printButtonStart = html.indexOf('id="print"');
const printButtonEnd = html.indexOf("</button>", printButtonStart);
assert.ok(printButtonStart >= 0 && html.slice(printButtonStart, printButtonEnd).includes("<svg"), "The print button must contain a printer pictogram");
assert.ok(css.includes("button.print"), "The print button needs its own distinct color");
assert.ok(/button\.print\s*\{[^}]*background:\s*#0f8a4d/.test(css), "The print button must be clearly colored (green)");

// Fenster so hoch wie vom Browser erlaubt (Popups sind auf 600px begrenzt).
assert.ok(/height:\s*600px/.test(css), "The popup must use the maximum practical popup height to reduce scrolling");

console.log("OK: Compact popup with status popover, top actions, auto timing and printer print button");
