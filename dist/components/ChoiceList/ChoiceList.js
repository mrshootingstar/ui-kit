"use client";
import { cx as e } from "../../internal/cx.js";
import { Button as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
import { createContext as i, isValidElement as a, useContext as o, useState as s } from "react";
// src/components/ChoiceList/ChoiceList.tsx
var c = /*#__PURE__*/ i(null);
function l({ label: t, value: r, defaultValue: i = null, onChange: a, isDisabled: o = !1, marks: l = {}, rightLabel: u = "Right answer", wrongLabel: d = "Wrong answer", selectedLabel: f = "Your answer", emphasizeRight: p = !0, children: m, className: h, ref: g }) {
	let [_, v] = s(i), y = r === void 0 ? _ : r, b = (e) => {
		o || e === y || (r === void 0 && v(e), a?.(e));
	}, x = {
		right: u,
		wrong: d,
		selected: f
	};
	return /* @__PURE__ */ n(c.Provider, {
		value: {
			value: y,
			choose: b,
			isDisabled: o,
			marks: l,
			markLabels: x,
			emphasizeRight: p
		},
		children: /* @__PURE__ */ n("ul", {
			ref: g,
			"aria-label": t,
			className: e("kit-choice-list", h),
			"data-disabled": o || void 0,
			children: m
		})
	});
}
function u(e) {
	if (!a(e)) return !1;
	let t = e.props["aria-hidden"];
	return t === !0 || t === "true";
}
function d({ id: i, children: a, marker: l, className: d, ref: f }) {
	let p = o(c);
	if (!p) throw Error("ChoiceListItem must be inside a ChoiceList.");
	let m = p.value === i, h = p.marks[i] ?? (m ? "selected" : void 0), [g] = s(h === "right"), _ = p.emphasizeRight && h === "right" && !g, v = /* @__PURE__ */ r("span", {
		className: "kit-choice-list-item__label",
		children: [a, h && /* @__PURE__ */ n("span", {
			className: "kit-choice-list-item__mark-label",
			children: `, ${p.markLabels[h]}`
		})]
	});
	return /* @__PURE__ */ n("li", {
		ref: f,
		className: e("kit-choice-list-item", d),
		"data-mark": h,
		"data-selected": m || void 0,
		"data-disabled": p.isDisabled || void 0,
		"data-emphasized": _ || void 0,
		children: /* @__PURE__ */ r(t, {
			className: "kit-choice-list-item__button",
			"aria-disabled": p.isDisabled || void 0,
			"aria-pressed": m,
			onPress: () => p.choose(i),
			children: [l === void 0 ? v : /* @__PURE__ */ r("span", {
				className: "kit-choice-list-item__content",
				children: [
					/* @__PURE__ */ r("span", {
						className: "kit-choice-list-item__marker",
						children: [l, !u(l) && /* @__PURE__ */ n("span", {
							className: "kit-choice-list-item__marker-separator",
							children: ","
						})]
					}),
					" ",
					v
				]
			}), /* @__PURE__ */ n("span", {
				className: "kit-choice-list-item__mark",
				"aria-hidden": "true"
			})]
		})
	});
}
export { l as ChoiceList, d as ChoiceListItem };
