"use client";
import { cx as e } from "../../internal/cx.js";
import { useCollapsingBand as t } from "../../internal/useCollapsingBand.js";
import { browserScroll as n } from "../../adapters/index.js";
import { Heading as r } from "react-aria-components";
import { jsx as i, jsxs as a } from "react/jsx-runtime";
// src/components/TopAppBar/LargeTopAppBar.tsx
function o({ title: o, headingLevel: s = 1, leading: c, actions: l, className: u, ref: d }) {
	let { barRef: f, bandRef: p, collapsed: m, bandSize: h } = t(n), g = { "--_kit-large-top-app-bar-band": `${h}px` };
	return /* @__PURE__ */ a("header", {
		ref: d,
		className: e("kit-large-top-app-bar", u),
		"data-collapsed": m || void 0,
		style: g,
		children: [/* @__PURE__ */ a("div", {
			ref: f,
			className: "kit-top-app-bar kit-large-top-app-bar__bar",
			children: [
				c && /* @__PURE__ */ i("div", {
					className: "kit-top-app-bar__leading",
					children: c
				}),
				/* @__PURE__ */ i("span", {
					className: "kit-top-app-bar__title kit-large-top-app-bar__compact-title",
					"aria-hidden": "true",
					children: o
				}),
				l && /* @__PURE__ */ i("div", {
					className: "kit-top-app-bar__actions",
					children: l
				})
			]
		}), /* @__PURE__ */ i("div", {
			ref: p,
			className: "kit-large-top-app-bar__band",
			children: /* @__PURE__ */ i(r, {
				level: s,
				className: "kit-large-top-app-bar__title",
				children: o
			})
		})]
	});
}
export { o as LargeTopAppBar };
