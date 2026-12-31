"use client";
import { Button as e } from "../Button/Button.js";
import { cx as t } from "../../internal/cx.js";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
import { Children as i, useId as a, useState as o } from "react";
// src/components/ChipGroup/ChipGroup.tsx
var s = (e) => `+${e} more`;
function c({ label: c, children: l, maxVisible: u = 4, foldFrom: d = 6, moreLabel: f = s, lessLabel: p = "Show fewer", className: m, ref: h }) {
	let g = a(), [_, v] = o(!1), y = i.toArray(l), b = y.length >= d && u < y.length, x = b && !_ ? y.slice(0, Math.max(0, u)) : y;
	return /* @__PURE__ */ r("div", {
		ref: h,
		className: t("kit-chip-group", m),
		children: [/* @__PURE__ */ n("ul", {
			id: g,
			"aria-label": c,
			className: "kit-chip-group__list",
			children: x.map((e, t) => /* @__PURE__ */ n("li", {
				className: "kit-chip-group__item",
				children: e
			}, t))
		}), b && /* @__PURE__ */ n(e, {
			variant: "text",
			className: "kit-chip-group__toggle",
			"aria-expanded": _,
			"aria-controls": g,
			onPress: () => v(!_),
			children: _ ? p : f(y.length - x.length)
		})]
	});
}
export { c as ChipGroup };
