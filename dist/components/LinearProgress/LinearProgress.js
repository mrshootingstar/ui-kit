"use client";
import { cx as e } from "../../internal/cx.js";
import { ProgressBar as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/LinearProgress/LinearProgress.tsx
function i({ label: i, valueText: a, indeterminateStyle: o = "sweep", className: s, ...c }) {
	return /* @__PURE__ */ n(t, {
		...c,
		"aria-label": i,
		valueLabel: a,
		className: e("kit-linear-progress", s),
		"data-indeterminate": c.isIndeterminate || void 0,
		"data-indeterminate-style": c.isIndeterminate ? o : void 0,
		children: ({ percentage: e = 0, isIndeterminate: t }) => /* @__PURE__ */ r("span", {
			className: "kit-linear-progress__track",
			children: [/* @__PURE__ */ n("span", {
				className: "kit-linear-progress__indicator",
				style: t ? void 0 : { inlineSize: `${e}%` }
			}), !t && /* @__PURE__ */ n("span", { className: "kit-linear-progress__stop" })]
		})
	});
}
export { i as LinearProgress };
