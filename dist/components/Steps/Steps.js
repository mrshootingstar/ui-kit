"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { VisuallyHidden as n } from "react-aria-components";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
// src/components/Steps/Steps.tsx
var a = {
	done: "done",
	current: "next",
	upcoming: "later"
};
function o({ label: o, items: s, stateLabels: c = a, className: l, ref: u }) {
	return /* @__PURE__ */ r("ol", {
		ref: u,
		"aria-label": o,
		className: e("kit-steps", l),
		children: s.map((e) => /* @__PURE__ */ i("li", {
			className: "kit-steps__item",
			"data-state": e.state,
			"aria-current": e.state === "current" ? "step" : void 0,
			children: [/* @__PURE__ */ i("span", {
				className: "kit-steps__head",
				children: [
					/* @__PURE__ */ r("span", {
						className: "kit-steps__glyph",
						"aria-hidden": "true",
						children: e.state === "done" && /* @__PURE__ */ r(t, {
							kind: "check",
							className: "kit-steps__mark"
						})
					}),
					/* @__PURE__ */ r("span", {
						className: "kit-steps__label",
						children: e.label
					}),
					/* @__PURE__ */ r(n, {
						elementType: "span",
						children: `, ${c[e.state]}`
					})
				]
			}), e.detail && /* @__PURE__ */ r("span", {
				className: "kit-steps__detail",
				children: e.detail
			})]
		}, e.id))
	});
}
export { o as Steps };
