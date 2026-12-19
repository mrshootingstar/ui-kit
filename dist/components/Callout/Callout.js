"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
// src/components/Callout/Callout.tsx
var r = {
	polite: "status",
	assertive: "alert"
};
function i({ status: i = "neutral", title: a, icon: o, children: s, action: c, announce: l, emphasis: u = "high", className: d, ref: f }) {
	return /* @__PURE__ */ n("div", {
		ref: f,
		role: l && r[l],
		className: e("kit-callout", d),
		"data-status": i,
		"data-emphasis": u,
		children: [o && /* @__PURE__ */ t("span", {
			className: "kit-callout__icon",
			"aria-hidden": "true",
			children: o
		}), /* @__PURE__ */ n("div", {
			className: "kit-callout__main",
			children: [/* @__PURE__ */ n("div", {
				className: "kit-callout__content",
				children: [a && /* @__PURE__ */ t("p", {
					className: "kit-callout__title",
					children: a
				}), s && /* @__PURE__ */ t("div", {
					className: "kit-callout__body",
					children: s
				})]
			}), c && /* @__PURE__ */ t("div", {
				className: "kit-callout__action",
				children: c
			})]
		})]
	});
}
export { i as Callout };
