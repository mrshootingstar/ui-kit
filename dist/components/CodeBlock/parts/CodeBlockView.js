"use client";
import { cx as e } from "../../../internal/cx.js";
import { Button as t } from "../../Button/Button.js";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
import { Fragment as i, useEffect as a, useState as o } from "react";
// src/components/CodeBlock/parts/CodeBlockView.tsx
var s = 2e3, c = (e) => e.replace(/\r?\n$/, "").split(/\r?\n/);
function l({ code: l, label: u, language: d, wrap: f, highlightLines: p = [], copyLabel: m, copiedLabel: h, className: g, ref: _, clipboard: v, scheduler: y }) {
	let [b, x] = o(0), S = b > 0;
	a(() => {
		if (b !== 0) return y.after(s, () => x(0));
	}, [b, y]);
	let C = async () => {
		try {
			await v.writeText(l), x((e) => e + 1);
		} catch {}
	}, w = new Set(p), T = c(l);
	return /* @__PURE__ */ r("div", {
		ref: _,
		className: e("kit-code-block", g),
		"data-wrap": f || void 0,
		"data-copied": S || void 0,
		children: [
			/* @__PURE__ */ r("div", {
				className: "kit-code-block__header",
				children: [d && /* @__PURE__ */ n("span", {
					className: "kit-code-block__language",
					children: d
				}), /* @__PURE__ */ n(t, {
					variant: "text",
					className: "kit-code-block__copy",
					onPress: () => void C(),
					children: S ? h : m
				})]
			}),
			/* @__PURE__ */ n("pre", {
				className: "kit-code-block__pre",
				role: "group",
				"aria-label": u,
				tabIndex: f ? void 0 : 0,
				children: /* @__PURE__ */ n("code", {
					className: "kit-code-block__code",
					"data-language": d,
					children: T.map((e, t) => /* @__PURE__ */ r(i, { children: [/* @__PURE__ */ n("span", {
						className: "kit-code-block__line",
						"data-highlighted": w.has(t + 1) || void 0,
						children: e
					}), t < T.length - 1 && "\n"] }, t))
				})
			}),
			/* @__PURE__ */ n("span", {
				role: "status",
				className: "kit-code-block__status",
				children: S ? h : null
			})
		]
	});
}
export { l as CodeBlockView, c as codeLines, s as copiedDuration };
