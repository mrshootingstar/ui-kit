"use client";
import { iconPath as e } from "../../icons.js";
import { cx as t } from "../../internal/cx.js";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
// src/components/Calendar/DayMarks.tsx
var i = (e) => `+${e}`;
function a({ items: a, max: o = 3, more: s = i, className: c }) {
	let l = a.slice(0, Math.max(0, o)), u = a.length - l.length;
	return /* @__PURE__ */ r("span", {
		className: t("kit-day-marks", c),
		children: [l.map((t, i) => /* @__PURE__ */ r("span", {
			className: "kit-day-marks__item",
			"data-status": t.status ?? "neutral",
			"data-projected": t.projected || void 0,
			children: [
				/* @__PURE__ */ n("span", { className: "kit-day-marks__glyph" }),
				t.icon != null && /* @__PURE__ */ n("span", {
					className: "kit-day-marks__icon",
					children: t.icon
				}),
				/* @__PURE__ */ n("span", {
					className: "kit-day-marks__text",
					"data-text": t.text
				}),
				t.repeats && /* @__PURE__ */ n("svg", {
					className: "kit-day-marks__repeat",
					viewBox: "0 -960 960 960",
					fill: "currentColor",
					"aria-hidden": "true",
					focusable: "false",
					children: /* @__PURE__ */ n("path", { d: e("repeat") })
				})
			]
		}, i)), u > 0 && /* @__PURE__ */ n("span", {
			className: "kit-day-marks__more",
			"data-text": s(u)
		})]
	});
}
export { a as DayMarks };
