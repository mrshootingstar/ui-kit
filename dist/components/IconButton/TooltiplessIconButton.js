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
	if (!e || e <= 0) return null;
	let r = new Intl.NumberFormat(n);
	return /* @__PURE__ */ s("span", {
		className: "kit-icon-button__badge",
		"aria-hidden": "true",
		children: e > t ? `${r.format(t)}+` : r.format(e)
	});
}
function g({ controlRef: o, ...l }) {
	let p = n(r, o), g = u(m);
	if (d(l)) {
		let { icon: t, label: n, className: r, ...i } = l;
		return /* @__PURE__ */ c(a, {
			...i,
			ref: o,
			"aria-label": n,
			className: e("kit-icon-button", r),
			children: [/* @__PURE__ */ s(f, { icon: t }), /* @__PURE__ */ s(h, {})]
		});
	}
	let { icon: _, label: v, className: y, ...b } = l, x = g === void 0 ? {} : {
		"aria-pressed": g,
		"data-selected": g || void 0
	};
	return /* @__PURE__ */ c(i, {
		...b,
		...x,
		ref: p,
		"aria-label": v,
		className: e("kit-icon-button", y),
		children: [b.isPending ? /* @__PURE__ */ s(t, {}) : /* @__PURE__ */ s(f, { icon: _ }), /* @__PURE__ */ s(h, {})]
	});
}
function _({ ref: e, variant: t = "standard", ...n }) {
	return /* @__PURE__ */ s(g, {
		...n,
		"data-variant": t,
		controlRef: e
	});
}
export { p as IconButtonBadgeContext, g as IconButtonControl, m as IconButtonToggleContext, _ as TooltiplessIconButton };
