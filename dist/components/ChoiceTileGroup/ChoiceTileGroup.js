"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Spinner as n } from "../../internal/Spinner.js";
import { useForgetAnnouncements as r } from "../../internal/useForgetAnnouncements.js";
import { browserAnnouncements as i } from "../../adapters/index.js";
import { Button as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
import { createContext as c, useContext as l, useState as u } from "react";
// src/components/ChoiceTileGroup/ChoiceTileGroup.tsx
var d = /*#__PURE__*/ c(null);
function f({ label: t, value: n, defaultValue: r = null, onChange: i, isDisabled: a = !1, children: s, className: c, ref: l }) {
	let [f, p] = u(r), m = n === void 0 ? f : n;
	return /* @__PURE__ */ o(d.Provider, {
		value: {
			value: m,
			choose: (e) => {
				a || e === m || (n === void 0 && p(e), i?.(e));
			},
			isDisabled: a
		},
		children: /* @__PURE__ */ o("div", {
			ref: l,
			className: e("kit-choice-tile-group", c),
			"data-disabled": a || void 0,
			children: /* @__PURE__ */ o("ul", {
				"aria-label": t,
				className: "kit-choice-tile-group__tiles",
				children: s
			})
		})
	});
}
function p({ id: c, children: u, icon: f, isDisabled: p = !1, isBusy: m = !1, isExpanded: h, controls: g, className: _, ref: v }) {
	let y = l(d), b = r(i);
	if (!y) throw Error("ChoiceTileGroup.Tile must be inside a ChoiceTileGroup.");
	let x = y.value === c, S = y.isDisabled || p;
	return /* @__PURE__ */ o("li", {
		ref: v,
		className: e("kit-choice-tile", _),
		"data-selected": x || void 0,
		"data-disabled": S || void 0,
		"data-busy": m || void 0,
		"aria-busy": m || void 0,
		children: /* @__PURE__ */ s(a, {
			ref: b,
			className: "kit-choice-tile__button",
			"aria-disabled": S || void 0,
			"aria-pressed": x,
			"aria-expanded": h,
			"aria-controls": g,
			isPending: m,
			onPress: () => {
				S || y.choose(c);
			},
			children: [
				(f !== void 0 || m) && /* @__PURE__ */ o("span", {
					className: "kit-choice-tile__icon",
					"aria-hidden": "true",
					children: m ? /* @__PURE__ */ o(n, {}) : f
				}),
				/* @__PURE__ */ o("span", {
					className: "kit-choice-tile__label",
					children: u
				}),
				x && /* @__PURE__ */ o(t, {
					kind: "check",
					className: "kit-choice-tile__check"
				})
			]
		})
	});
}
var m = /*#__PURE__*/ Object.assign(f, { Tile: p });
export { m as ChoiceTileGroup };
