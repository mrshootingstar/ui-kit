"use client";
import { browserClipboard as e, browserScheduler as t } from "../../adapters/index.js";
import { CodeBlockView as n, copiedDuration as r } from "./parts/CodeBlockView.js";
import { jsx as i } from "react/jsx-runtime";
// src/components/CodeBlock/CodeBlock.tsx
function a({ wrap: r = !1, copyLabel: a = "Copy", copiedLabel: o = "Copied", ...s }) {
	return /* @__PURE__ */ i(n, {
		...s,
		wrap: r,
		copyLabel: a,
		copiedLabel: o,
		clipboard: e,
		scheduler: t
	});
}
export { a as CodeBlock, r as copiedDuration };
