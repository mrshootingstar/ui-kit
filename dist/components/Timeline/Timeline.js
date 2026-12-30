"use client";
import { cx as e } from "../../internal/cx.js";
import { VisuallyHidden as t } from "react-aria-components";
import { Fragment as n, jsx as r, jsxs as i } from "react/jsx-runtime";
import { createContext as a, useContext as o } from "react";
// src/components/Timeline/Timeline.tsx
var s = {
	filled: "done",
	ring: "upcoming",
	error: "needs attention",
	end: "end"
}, c = a(s);
function l({ label: t, markerLabels: n = s, children: i, className: a, ref: o }) {
	return /* @__PURE__ */ r("ol", {
		ref: o,
		"aria-label": t,
		className: e("kit-timeline", a),
		children: /* @__PURE__ */ r(c.Provider, {
			value: n,
			children: i
		})
	});
}
function u({ marker: a = "ring", markerLabel: s, time: l, connector: u, children: d, className: f }) {
	let p = o(c);
	return /* @__PURE__ */ i("li", {
		className: e("kit-timeline__node", f),
		"data-marker": a,
		children: [
			u != null && /* @__PURE__ */ i(n, { children: [/* @__PURE__ */ r("span", {
				className: "kit-timeline__rail kit-timeline__rail--connector",
				"aria-hidden": "true"
			}), /* @__PURE__ */ r("div", {
				className: "kit-timeline__connector",
				children: u
			})] }),
			/* @__PURE__ */ i("span", {
				className: "kit-timeline__rail",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ r("span", { className: "kit-timeline__line kit-timeline__line--before" }),
					/* @__PURE__ */ r("span", { className: "kit-timeline__marker" }),
					/* @__PURE__ */ r("span", { className: "kit-timeline__line kit-timeline__line--after" })
				]
			}),
			/* @__PURE__ */ i("div", {
				className: "kit-timeline__body",
				children: [
					l != null && /* @__PURE__ */ r("div", {
						className: "kit-timeline__time",
						children: l
					}),
					/* @__PURE__ */ r(t, {
						elementType: "span",
						children: s ?? p[a]
					}),
					d
				]
			})
		]
	});
}
var d = /*#__PURE__*/ Object.assign(l, { Node: u });
export { d as Timeline };
