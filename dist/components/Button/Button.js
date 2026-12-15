"use client";
import { cx as e } from "../../internal/cx.js";
import { Spinner as t } from "../../internal/Spinner.js";
import { useHiddenDescription as n } from "../../internal/HiddenDescription.js";
import { Button as r, Link as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
// src/components/Button/Button.tsx
function c({ iconStart: e, iconEnd: n, children: r, isPending: i, description: c }) {
	return /* @__PURE__ */ s(a, { children: [
		c,
		i && /* @__PURE__ */ o(t, {}),
		e && /* @__PURE__ */ o("span", {
			className: "kit-button__icon",
			"aria-hidden": "true",
			children: e
		}),
		/* @__PURE__ */ o("span", {
			className: "kit-button__label",
			children: r
		}),
		n && /* @__PURE__ */ o("span", {
			className: "kit-button__icon",
			"aria-hidden": "true",
			children: n
		})
	] });
}
var l = (e) => typeof e.href == "string";
function u(t) {
	let a = n(t["aria-description"], t["aria-describedby"]);
	if (l(t)) {
		let { variant: n = "filled", size: r = "default", iconStart: s, iconEnd: l, className: u, children: d, ...f } = t;
		return /* @__PURE__ */ o(i, {
			...f,
			"aria-describedby": a.describedBy,
			className: e("kit-button", u),
			"data-variant": n,
			"data-size": r,
			children: /* @__PURE__ */ o(c, {
				iconStart: s,
				iconEnd: l,
				description: a.node,
				children: d
			})
		});
	}
	let { variant: s = "filled", size: u = "default", iconStart: d, iconEnd: f, className: p, children: m, isPending: h, ...g } = t;
	return /* @__PURE__ */ o(r, {
		...g,
		"aria-describedby": a.describedBy,
		isPending: h,
		className: e("kit-button", p),
		"data-variant": s,
		"data-size": u,
		children: /* @__PURE__ */ o(c, {
			iconStart: d,
			iconEnd: f,
			isPending: h,
			description: a.node,
			children: m
		})
	});
}
export { u as Button };
