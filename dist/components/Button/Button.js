"use client";
import { cx as e } from "../../internal/cx.js";
import { Spinner as t } from "../../internal/Spinner.js";
import { useForgetAnnouncements as n } from "../../internal/useForgetAnnouncements.js";
import { useHiddenDescription as r } from "../../internal/HiddenDescription.js";
import { browserAnnouncements as i } from "../../adapters/index.js";
import { Button as a, Link as o } from "react-aria-components";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
// src/components/Button/Button.tsx
function u({ iconStart: e, iconEnd: n, children: r, isPending: i, description: a }) {
	return /* @__PURE__ */ l(s, { children: [
		a,
		i && /* @__PURE__ */ c(t, {}),
		e && /* @__PURE__ */ c("span", {
			className: "kit-button__icon",
			"aria-hidden": "true",
			children: e
		}),
		/* @__PURE__ */ c("span", {
			className: "kit-button__label",
			children: r
		}),
		n && /* @__PURE__ */ c("span", {
			className: "kit-button__icon",
			"aria-hidden": "true",
			children: n
		})
	] });
}
var d = (e) => typeof e.href == "string";
function f({ ref: e, ...t }) {
	let r = n(i, e);
	return /* @__PURE__ */ c(a, {
		...t,
		ref: r
	});
}
function p(t) {
	let n = r(t["aria-description"], t["aria-describedby"]);
	if (d(t)) {
		let { variant: r = "filled", size: i = "default", iconStart: a, iconEnd: s, className: l, children: d, ...f } = t;
		return /* @__PURE__ */ c(o, {
			...f,
			"aria-describedby": n.describedBy,
			className: e("kit-button", l),
			"data-variant": r,
			"data-size": i,
			children: /* @__PURE__ */ c(u, {
				iconStart: a,
				iconEnd: s,
				description: n.node,
				children: d
			})
		});
	}
	let { variant: i = "filled", size: a = "default", iconStart: s, iconEnd: l, className: p, children: m, isPending: h, ...g } = t;
	return /* @__PURE__ */ c(f, {
		...g,
		"aria-describedby": n.describedBy,
		isPending: h,
		className: e("kit-button", p),
		"data-variant": i,
		"data-size": a,
		children: /* @__PURE__ */ c(u, {
			iconStart: s,
			iconEnd: l,
			isPending: h,
			description: n.node,
			children: m
		})
	});
}
export { p as Button };
