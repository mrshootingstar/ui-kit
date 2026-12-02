"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
// src/components/Grid/Grid.tsx
function n({ children: n, className: r, ref: i }) {
	return /* @__PURE__ */ t("div", {
		ref: i,
		className: e("kit-grid", r),
		children: /* @__PURE__ */ t("div", {
			className: "kit-grid__track",
			children: n
		})
	});
}
function r({ span: n = 12, children: r, className: i, ref: a }) {
	return /* @__PURE__ */ t("div", {
		ref: a,
		className: e("kit-grid__item", i),
		"data-span": n,
		style: { "--_kit-grid-span": n },
		children: r
	});
}
var i = /*#__PURE__*/ Object.assign(n, { Item: r });
export { i as Grid };
