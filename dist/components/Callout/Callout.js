"use client";
import { iconCheck as e, iconError as t, iconInfo as n, iconViewBox as r, iconWarning as i } from "../../icons.js";
import { cx as a } from "../../internal/cx.js";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
// src/components/Callout/Callout.tsx
var c = {
	polite: "status",
	assertive: "alert"
}, l = {
	neutral: n,
	success: e,
	warning: i,
	error: t
};
function u({ status: e }) {
	return /* @__PURE__ */ o("svg", {
		viewBox: r,
		fill: "currentColor",
		children: /* @__PURE__ */ o("path", { d: l[e] })
	});
}
function d({ status: e = "neutral", title: t, icon: n, children: r, action: i, announce: l, emphasis: d = "high", className: f, ref: p }) {
	let m = n === void 0 && d === "low" ? /* @__PURE__ */ o(u, { status: e }) : n;
	return /* @__PURE__ */ s("div", {
		ref: p,
		role: l && c[l],
		className: a("kit-callout", f),
		"data-status": e,
		"data-emphasis": d,
		children: [m && /* @__PURE__ */ o("span", {
			className: "kit-callout__icon",
			"aria-hidden": "true",
			children: m
		}), /* @__PURE__ */ s("div", {
			className: "kit-callout__main",
			children: [/* @__PURE__ */ s("div", {
				className: "kit-callout__content",
				children: [t && /* @__PURE__ */ o("p", {
					className: "kit-callout__title",
					children: t
				}), r && /* @__PURE__ */ o("div", {
					className: "kit-callout__body",
					children: r
				})]
			}), i && /* @__PURE__ */ o("div", {
				className: "kit-callout__action-row",
				children: /* @__PURE__ */ o("div", {
					className: "kit-callout__action",
					children: i
				})
			})]
		})]
	});
}
export { d as Callout };
