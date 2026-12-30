"use client";
import { cx as e } from "../../internal/cx.js";
import { Heading as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/TopAppBar/TopAppBar.tsx
function i({ title: i, headingLevel: a = 1, titleAs: o = "heading", hideTitleBelow: s, leading: c, actions: l, titleWrap: u, className: d, ref: f }) {
	let p = s ? { "--_kit-top-app-bar-hide-title-below": s } : void 0;
	return /* @__PURE__ */ r("header", {
		ref: f,
		className: e("kit-top-app-bar", d),
		style: p,
		"data-title-wrap": u || void 0,
		"data-hide-title": s ? "" : void 0,
		children: [
			c && /* @__PURE__ */ n("div", {
				className: "kit-top-app-bar__leading",
				children: c
			}),
			o === "label" ? /* @__PURE__ */ n("div", {
				className: "kit-top-app-bar__title",
				children: i
			}) : /* @__PURE__ */ n(t, {
				level: a,
				className: "kit-top-app-bar__title",
				children: i
			}),
			l && /* @__PURE__ */ n("div", {
				className: "kit-top-app-bar__actions",
				children: l
			})
		]
	});
}
export { i as TopAppBar };
