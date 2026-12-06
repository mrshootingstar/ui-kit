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
function d({ id: o, children: c, icon: u, isDisabled: d = !1, isBusy: f = !1, isExpanded: p, controls: m, className: h, ref: g }) {
	let _ = s(l);
	if (!_) throw Error("ChoiceTileGroup.Tile must be inside a ChoiceTileGroup.");
	let v = _.value === o, y = _.isDisabled || d;
	return /* @__PURE__ */ i("li", {
		ref: g,
		className: e("kit-choice-tile", h),
		"data-selected": v || void 0,
		"data-disabled": y || void 0,
		"data-busy": f || void 0,
		"aria-busy": f || void 0,
		children: /* @__PURE__ */ a(r, {
			className: "kit-choice-tile__button",
			"aria-disabled": y || void 0,
			"aria-pressed": v,
			"aria-expanded": p,
			"aria-controls": m,
			isPending: f,
			onPress: () => {
				y || _.choose(o);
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
				v && /* @__PURE__ */ i(t, {
					kind: "check",
					className: "kit-choice-tile__check"
				})
			]
		})
	});
}
var f = /*#__PURE__*/ Object.assign(u, { Tile: d });
export { f as ChoiceTileGroup };
