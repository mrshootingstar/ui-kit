"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
// src/components/PhoneFrame/PhoneFrame.tsx
var r = {
	iphone: {
		width: 402,
		height: 874,
		safeTop: 62,
		safeBottom: 34,
		corner: 55,
		bezel: 14,
		camera: {
			top: 14,
			width: 122,
			height: 36
		},
		homeBar: {
			bottom: 8,
			width: 140,
			height: 5
		}
	},
	android: {
		width: 412,
		height: 924,
		safeTop: 54,
		safeBottom: 24,
		corner: 50,
		bezel: 11,
		camera: {
			top: 17,
			width: 32,
			height: 32
		},
		homeBar: {
			bottom: 10,
			width: 108,
			height: 4
		}
	}
}, i = (e) => `${e}px`;
function a({ width: e, height: t, safeTop: n, safeBottom: r, bezel: a, camera: o, homeBar: s }) {
	let c = e + 2 * a, l = t + 2 * a;
	return {
		aspectRatio: `${c} / ${l}`,
		"--kit-comp-phone-frame-safe-top": i(n),
		"--kit-comp-phone-frame-safe-bottom": i(r),
		"--_kit-phone-frame-width": i(c),
		"--_kit-phone-frame-height": i(l),
		"--_kit-phone-frame-bezel": i(a),
		"--_kit-phone-frame-camera-top": i(o.top),
		"--_kit-phone-frame-camera-width": i(o.width),
		"--_kit-phone-frame-camera-height": i(o.height),
		"--_kit-phone-frame-bar-bottom": i(s.bottom),
		"--_kit-phone-frame-bar-width": i(s.width),
		"--_kit-phone-frame-bar-height": i(s.height)
	};
}
function o({ children: i, device: o = "iphone", className: s, ref: c }) {
	let l = r[o], u = { borderRadius: l.corner + l.bezel }, d = { borderRadius: l.corner };
	return /* @__PURE__ */ t("div", {
		ref: c,
		className: e("kit-phone-frame", s),
		"data-device": o,
		style: a(l),
		children: /* @__PURE__ */ n("div", {
			className: "kit-phone-frame__body",
			style: u,
			children: [
				/* @__PURE__ */ t("div", {
					className: "kit-phone-frame__screen",
					style: d,
					children: i
				}),
				/* @__PURE__ */ t("span", {
					className: "kit-phone-frame__camera",
					style: d,
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ t("span", {
					className: "kit-phone-frame__home-bar",
					style: d,
					"aria-hidden": "true"
				})
			]
		})
	});
}
export { o as PhoneFrame };
