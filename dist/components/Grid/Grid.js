"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
import { createContext as n, useContext as r } from "react";
// src/components/Grid/Grid.tsx
var i = n(!1);
function a({ children: n, as: r = "div", className: a, ref: o }) {
	let s = r !== "div";
	return /* @__PURE__ */ t("div", {
		ref: o,
		className: e("kit-grid", a),
		children: /* @__PURE__ */ t(r, {
			className: "kit-grid__track",
			role: s ? "list" : void 0,
			children: /* @__PURE__ */ t(i.Provider, {
				value: s,
				children: n
			})
		})
	});
}
function o({ span: n = 12, spanMedium: a = 8, spanCompact: o = 4, rowSpan: s = 1, rowSpanMedium: c = 1, children: l, className: u, ref: d }) {
	let f = r(i), p = {
		"--_kit-grid-span": n,
		"--_kit-grid-span-medium": a,
		"--_kit-grid-span-compact": o,
		"--_kit-grid-row-span": s,
		"--_kit-grid-row-span-medium": c
	}, m = e("kit-grid__item", u), h = s > 1 ? s : void 0, g = c > 1 ? c : void 0;
	return f ? /* @__PURE__ */ t("li", {
		className: m,
		"data-span": n,
		"data-span-medium": a,
		"data-span-compact": o,
		"data-row-span": h,
		"data-row-span-medium": g,
		style: p,
		children: /* @__PURE__ */ t("div", {
			ref: d,
			className: "kit-grid__content",
			children: l
		})
	}) : /* @__PURE__ */ t("div", {
		ref: d,
		className: m,
		"data-span": n,
		"data-span-medium": a,
		"data-span-compact": o,
		"data-row-span": h,
		"data-row-span-medium": g,
		style: p,
		children: l
	});
}
var s = /*#__PURE__*/ Object.assign(a, { Item: o });
export { s as Grid };
