"use client";
import "../../icons.js";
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
			"data-projected": e.projected || void 0,
			children: [
				/* @__PURE__ */ t("span", { className: "kit-day-marks__glyph" }),
				e.icon != null && /* @__PURE__ */ t("span", {
					className: "kit-day-marks__icon",
					children: e.icon
				}),
				/* @__PURE__ */ t("span", {
					className: "kit-day-marks__text",
					"data-text": e.text
				}),
				e.repeats && /* @__PURE__ */ t("svg", {
					className: "kit-day-marks__repeat",
					viewBox: "0 -960 960 960",
					fill: "currentColor",
					"aria-hidden": "true",
					focusable: "false",
					children: /* @__PURE__ */ t("path", { d: "M280-80 120-240l160-160 42 44-86 86h464v-160h60v220H236l86 86-42 44Zm-80-450v-220h524l-86-86 42-44 160 160-160 160-42-44 86-86H260v160h-60Z" })
				})
			]
		}, r)), l > 0 && /* @__PURE__ */ t("span", {
			className: "kit-day-marks__more",
			"data-text": o(l)
		})]
	});
}
export { i as DayMarks };
