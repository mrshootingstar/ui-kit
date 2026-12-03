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
function o({ span: n = 12, spanMedium: a = 8, spanCompact: o = 4, children: s, className: c, ref: l }) {
	let u = r(i), d = {
		"--_kit-grid-span": n,
		"--_kit-grid-span-medium": a,
		"--_kit-grid-span-compact": o
	}, f = e("kit-grid__item", c);
	return u ? /* @__PURE__ */ t("li", {
		className: f,
		"data-span": n,
		"data-span-medium": a,
		"data-span-compact": o,
		style: d,
		children: /* @__PURE__ */ t("div", {
			ref: l,
			className: "kit-grid__content",
			children: s
		})
	}) : /* @__PURE__ */ t("div", {
		ref: l,
		className: f,
		"data-span": n,
		"data-span-medium": a,
		"data-span-compact": o,
		style: d,
		children: s
	});
}
var s = /*#__PURE__*/ Object.assign(a, { Item: o });
export { s as Grid };
