"use client";
import { cx as e } from "../../internal/cx.js";
import { Separator as t, Toolbar as n } from "react-aria-components";
import { jsx as r } from "react/jsx-runtime";
import { createContext as i, useContext as a } from "react";
// src/components/Toolbar/Toolbar.tsx
var o = i("horizontal");
function s({ label: t, orientation: i = "horizontal", children: a, className: s, ...c }) {
	return /* @__PURE__ */ r(n, {
		...c,
		"aria-label": t,
		orientation: i,
		className: e("kit-toolbar", s),
		children: /* @__PURE__ */ r(o.Provider, {
			value: i,
			children: a
		})
	});
}
function c({ className: n, ref: i }) {
	let s = a(o) === "horizontal" ? "vertical" : "horizontal";
	return /* @__PURE__ */ r(t, {
		ref: i,
		orientation: s,
		className: e("kit-toolbar__separator", n),
		"data-orientation": s
	});
}
var l = /*#__PURE__*/ Object.assign(s, { Separator: c });
export { l as Toolbar };
