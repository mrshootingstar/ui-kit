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
var p = l({}), m = l(void 0);
function h() {
	let { count: e, max: t = 99 } = u(p), { locale: n } = o();
	if (!e || e <= 0) return;
	let r = new Intl.NumberFormat(n);
	return e > t ? `${r.format(t)}+` : r.format(e);
}
function g({ text: e }) {
	return e ? /* @__PURE__ */ s("span", {
		className: "kit-icon-button__badge",
		"aria-hidden": "true",
		children: e
	}) : null;
}
var _ = (e) => e ? { "--_kit-icon-button-badge-characters": e.length } : void 0;
function v({ controlRef: o, ...l }) {
	let p = n(r, o), v = u(m), y = h();
	if (d(l)) {
		let { icon: t, label: n, className: r, ...i } = l;
		return /* @__PURE__ */ c(a, {
			...i,
			ref: o,
			"aria-label": n,
			className: e("kit-icon-button", r),
			style: _(y),
			children: [/* @__PURE__ */ s(f, { icon: t }), /* @__PURE__ */ s(g, { text: y })]
		});
	}
	let { icon: b, label: x, className: S, ...C } = l, w = v === void 0 ? {} : {
		"aria-pressed": v,
		"data-selected": v || void 0
	};
	return /* @__PURE__ */ c(i, {
		...C,
		...w,
		ref: p,
		"aria-label": x,
		className: e("kit-icon-button", S),
		style: _(y),
		children: [C.isPending ? /* @__PURE__ */ s(t, {}) : /* @__PURE__ */ s(f, { icon: b }), /* @__PURE__ */ s(g, { text: y })]
	});
}
function y({ ref: e, variant: t = "standard", ...n }) {
	return /* @__PURE__ */ s(v, {
		...n,
		"data-variant": t,
		controlRef: e
	});
}
export { p as IconButtonBadgeContext, v as IconButtonControl, m as IconButtonToggleContext, y as TooltiplessIconButton };
