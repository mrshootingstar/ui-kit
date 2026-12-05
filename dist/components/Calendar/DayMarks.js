"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
// src/components/Calendar/DayMarks.tsx
var r = (e) => `+${e}`;
function i({ items: i, max: a = 3, more: o = r, className: s }) {
	let c = i.slice(0, Math.max(0, a)), l = i.length - c.length;
	return /* @__PURE__ */ n("span", {
		className: e("kit-day-marks", s),
		children: [c.map((e, r) => /* @__PURE__ */ n("span", {
			className: "kit-day-marks__item",
			"data-status": e.status ?? "neutral",
			children: [
				/* @__PURE__ */ t("span", { className: "kit-day-marks__glyph" }),
				e.icon != null && /* @__PURE__ */ t("span", {
					className: "kit-day-marks__icon",
					children: e.icon
				}),
				/* @__PURE__ */ t("span", {
					className: "kit-day-marks__text",
					"data-text": e.text
				})
			]
		}, r)), l > 0 && /* @__PURE__ */ t("span", {
			className: "kit-day-marks__more",
			"data-text": o(l)
		})]
	});
}
export { i as DayMarks };
