"use client";
import { cx as e } from "../../internal/cx.js";
import { Heading as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/TopAppBar/TopAppBar.tsx
function i({ title: i, headingLevel: a = 1, leading: o, actions: s, titleWrap: c, className: l, ref: u }) {
	return /* @__PURE__ */ r("header", {
		ref: u,
		className: e("kit-top-app-bar", l),
		"data-title-wrap": c || void 0,
		children: [
			o && /* @__PURE__ */ n("div", {
				className: "kit-top-app-bar__leading",
				children: o
			}),
			/* @__PURE__ */ n(t, {
				level: a,
				className: "kit-top-app-bar__title",
				children: i
			}),
			s && /* @__PURE__ */ n("div", {
				className: "kit-top-app-bar__actions",
				children: s
			})
		]
	});
}
export { i as TopAppBar };
