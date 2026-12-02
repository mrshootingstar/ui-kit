"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Spinner as n } from "../../internal/Spinner.js";
import { Button as r } from "react-aria-components";
import { jsx as i, jsxs as a } from "react/jsx-runtime";
import { createContext as o, useContext as s, useState as c } from "react";
// src/components/ChoiceTileGroup/ChoiceTileGroup.tsx
var l = /*#__PURE__*/ o(null);
function u({ label: t, value: n, defaultValue: r = null, onChange: a, isDisabled: o = !1, children: s, className: u, ref: d }) {
	let [f, p] = c(r), m = n === void 0 ? f : n;
	return /* @__PURE__ */ i(l.Provider, {
		value: {
			value: m,
			choose: (e) => {
				o || e === m || (n === void 0 && p(e), a?.(e));
			},
			isDisabled: o
		},
		children: /* @__PURE__ */ i("div", {
			ref: d,
			className: e("kit-choice-tile-group", u),
			"data-disabled": o || void 0,
			children: /* @__PURE__ */ i("ul", {
				"aria-label": t,
				className: "kit-choice-tile-group__tiles",
				children: s
			})
		})
	});
}
function d({ id: o, children: c, icon: u, isDisabled: d = !1, isBusy: f = !1, className: p, ref: m }) {
	let h = s(l);
	if (!h) throw Error("ChoiceTileGroup.Tile must be inside a ChoiceTileGroup.");
	let g = h.value === o, _ = h.isDisabled || d;
	return /* @__PURE__ */ i("li", {
		ref: m,
		className: e("kit-choice-tile", p),
		"data-selected": g || void 0,
		"data-disabled": _ || void 0,
		"data-busy": f || void 0,
		"aria-busy": f || void 0,
		children: /* @__PURE__ */ a(r, {
			className: "kit-choice-tile__button",
			"aria-disabled": _ || void 0,
			"aria-pressed": g,
			isPending: f,
			onPress: () => {
				_ || h.choose(o);
			},
			children: [
				(u !== void 0 || f) && /* @__PURE__ */ i("span", {
					className: "kit-choice-tile__icon",
					"aria-hidden": "true",
					children: f ? /* @__PURE__ */ i(n, {}) : u
				}),
				/* @__PURE__ */ i("span", {
					className: "kit-choice-tile__label",
					children: c
				}),
				g && /* @__PURE__ */ i(t, {
					kind: "check",
					className: "kit-choice-tile__check"
				})
			]
		})
	});
}
var f = /*#__PURE__*/ Object.assign(u, { Tile: d });
export { f as ChoiceTileGroup };
