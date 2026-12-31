"use client";
import { cx as e } from "../../internal/cx.js";
import { ProgressBar as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/CircularProgress/CircularProgress.tsx
var i = 25;
function a({ label: a, valueText: o, className: s, ...c }) {
	return /* @__PURE__ */ n(t, {
		...c,
		"aria-label": a,
		valueLabel: o,
		className: e("kit-circular-progress", s),
		"data-indeterminate": c.isIndeterminate || void 0,
		children: ({ percentage: e = 0, isIndeterminate: t }) => {
			let a = t ? i : e;
			return /* @__PURE__ */ r("svg", {
				className: "kit-circular-progress__svg",
				viewBox: "0 0 48 48",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ n("circle", {
					className: "kit-circular-progress__track",
					cx: "24",
					cy: "24",
					r: "20",
					pathLength: 100
				}), /* @__PURE__ */ n("circle", {
					className: "kit-circular-progress__indicator",
					cx: "24",
					cy: "24",
					r: "20",
					pathLength: 100,
					strokeDasharray: `${a} ${100 - a}`
				})]
			});
		}
	});
}
export { a as CircularProgress };
