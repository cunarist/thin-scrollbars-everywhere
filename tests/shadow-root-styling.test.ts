/**
 * Regression: the document and every shadow root, open or closed, made
 * before or after the call, adopt the one shared scrollbar sheet exactly
 * once, and the patched `attachShadow` keeps its name.
 */

import { expect, it } from "vite-plus/test";

import { applyThinScrollbarsEverywhere } from "#scrollbars";

/** The scrollbar sheet a root adopted, read from its CSS text. */
function hasThinSheet(root: Document | ShadowRoot): boolean {
  return root.adoptedStyleSheets.some((sheet) =>
    [...sheet.cssRules].some((rule) =>
      rule.cssText.includes("scrollbar-width: thin"),
    ),
  );
}

it("styles the document and every shadow root", () => {
  const early = document.createElement("div");
  const earlyRoot = early.attachShadow({ mode: "open" });
  document.body.append(early);

  applyThinScrollbarsEverywhere();
  expect(hasThinSheet(document)).toBe(true);
  expect(hasThinSheet(earlyRoot)).toBe(true);

  const host = document.createElement("div");
  const openRoot = host.attachShadow({ mode: "open" });
  const closedHost = document.createElement("div");
  const closedRoot = closedHost.attachShadow({ mode: "closed" });
  expect(hasThinSheet(openRoot)).toBe(true);
  expect(hasThinSheet(closedRoot)).toBe(true);
});

it("adopts one shared sheet only once per root", () => {
  applyThinScrollbarsEverywhere();
  applyThinScrollbarsEverywhere();
  const root = document.createElement("div").attachShadow({ mode: "open" });
  expect(root.adoptedStyleSheets).toHaveLength(1);
  expect(root.adoptedStyleSheets[0]).toBe(document.adoptedStyleSheets.at(-1));
});

it("keeps the patched method's name", () => {
  applyThinScrollbarsEverywhere();
  expect(Element.prototype.attachShadow.name).toBe("attachShadow");
});

it("reaches the patch for a direct call and returns the real root", () => {
  applyThinScrollbarsEverywhere();
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  expect(host.shadowRoot).toBe(root);
  expect(root.host).toBe(host);
  expect(hasThinSheet(root)).toBe(true);
});

it("reaches the patch through call with the right receiver", () => {
  applyThinScrollbarsEverywhere();
  const host = document.createElement("div");
  const root = Element.prototype.attachShadow.call(host, { mode: "open" });
  expect(host.shadowRoot).toBe(root);
  expect(root.host).toBe(host);
  expect(hasThinSheet(root)).toBe(true);
});

it("returns the real closed root and keeps it closed", () => {
  applyThinScrollbarsEverywhere();
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "closed" });
  expect(host.shadowRoot).toBeNull();
  expect(root.host).toBe(host);
  expect(hasThinSheet(root)).toBe(true);
});
