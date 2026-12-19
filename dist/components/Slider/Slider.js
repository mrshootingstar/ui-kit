"use client";
import { cx as e } from "../../internal/cx.js";
import { Label as t, Slider as n, SliderFill as r, SliderOutput as i, SliderThumb as a, SliderTrack as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
// src/components/Slider/Slider.tsx
function l({ label: l, className: u, ...d }) {
	return /* @__PURE__ */ c(n, {
		...d,
		className: e("kit-slider", u),
		children: [
			/* @__PURE__ */ s(t, {
				className: "kit-slider__label",
				children: l
			}),
			/* @__PURE__ */ s(i, { className: "kit-slider__output" }),
			/* @__PURE__ */ c(o, {
				className: "kit-slider__track",
				children: [/* @__PURE__ */ s("span", {
					className: "kit-slider__rail",
					children: /* @__PURE__ */ s(r, { className: "kit-slider__fill" })
				}), /* @__PURE__ */ s(a, { className: "kit-slider__thumb" })]
			})
		]
	});
}
export { l as Slider };
