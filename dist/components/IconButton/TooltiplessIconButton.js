"use client";
import { cx as e } from "../../internal/cx.js";
import { Spinner as t } from "../../internal/Spinner.js";
import { Button as n, Link as r } from "react-aria-components";
import { jsx as i } from "react/jsx-runtime";
import "react";
// src/components/IconButton/TooltiplessIconButton.tsx
var a = (e) => typeof e.href == "string";
function o({ icon: e }) {
	return /* @__PURE__ */ i("span", {
		className: "kit-icon-button__icon",
		"aria-hidden": "true",
		children: e
	});
}
function s({ controlRef: s, ...c }) {
	if (a(c)) {
		let { icon: t, label: n, className: a, ...l } = c;
		return /* @__PURE__ */ i(r, {
			...l,
			ref: s,
			"aria-label": n,
			className: e("kit-icon-button", a),
			children: /* @__PURE__ */ i(o, { icon: t })
		});
	}
	let { icon: l, label: u, className: d, ...f } = c;
	return /* @__PURE__ */ i(n, {
		...f,
		ref: s,
		"aria-label": u,
		className: e("kit-icon-button", d),
		children: f.isPending ? /* @__PURE__ */ i(t, {}) : /* @__PURE__ */ i(o, { icon: l })
	});
}
function c({ ref: e, variant: t = "standard", ...n }) {
	return /* @__PURE__ */ i(s, {
		...n,
		"data-variant": t,
		controlRef: e
	});
}
export { s as IconButtonControl, c as TooltiplessIconButton };
