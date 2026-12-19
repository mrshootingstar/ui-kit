"use client";
import { cx as e } from "../../internal/cx.js";
import { Spinner as t } from "../../internal/Spinner.js";
import { useForgetAnnouncements as n } from "../../internal/useForgetAnnouncements.js";
import { browserAnnouncements as r } from "../../adapters/index.js";
import { Button as i, Link as a, useLocale as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import { createContext as l, useContext as u } from "react";
// src/components/IconButton/TooltiplessIconButton.tsx
var d = (e) => typeof e.href == "string";
function f({ icon: e }) {
	return /* @__PURE__ */ s("span", {
		className: "kit-icon-button__icon",
		"aria-hidden": "true",
		children: e
	});
}
var p = l({});
function m() {
	let { count: e, max: t = 99 } = u(p), { locale: n } = o();
	if (!e || e <= 0) return null;
	let r = new Intl.NumberFormat(n);
	return /* @__PURE__ */ s("span", {
		className: "kit-icon-button__badge",
		"aria-hidden": "true",
		children: e > t ? `${r.format(t)}+` : r.format(e)
	});
}
function h({ controlRef: o, ...l }) {
	let u = n(r, o);
	if (d(l)) {
		let { icon: t, label: n, className: r, ...i } = l;
		return /* @__PURE__ */ c(a, {
			...i,
			ref: o,
			"aria-label": n,
			className: e("kit-icon-button", r),
			children: [/* @__PURE__ */ s(f, { icon: t }), /* @__PURE__ */ s(m, {})]
		});
	}
	let { icon: p, label: h, className: g, ..._ } = l;
	return /* @__PURE__ */ c(i, {
		..._,
		ref: u,
		"aria-label": h,
		className: e("kit-icon-button", g),
		children: [_.isPending ? /* @__PURE__ */ s(t, {}) : /* @__PURE__ */ s(f, { icon: p }), /* @__PURE__ */ s(m, {})]
	});
}
function g({ ref: e, variant: t = "standard", ...n }) {
	return /* @__PURE__ */ s(h, {
		...n,
		"data-variant": t,
		controlRef: e
	});
}
export { p as IconButtonBadgeContext, h as IconButtonControl, g as TooltiplessIconButton };
