"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Checkbox as r, Disclosure as i, DisclosureGroup as a, DisclosurePanel as o } from "react-aria-components";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
import { Children as u, createContext as d, isValidElement as f, useContext as p, useState as m } from "react";
// src/components/SelectableList/SelectableList.tsx
var h = d({
	chosen: [],
	choose: () => {},
	isDisabled: !1
}), g = d({
	name: "",
	isExpandable: !0
});
function _({ label: t, selectedKeys: n, defaultSelectedKeys: r, onSelectionChange: i, expandedKeys: o, defaultExpandedKeys: s, onExpandedChange: l, allowsMultipleExpanded: u = !1, isDisabled: d = !1, children: f, className: p, ref: g }) {
	let [_, v] = m(r ?? []), y = n ?? _;
	return /* @__PURE__ */ c(a, {
		ref: g,
		className: e("kit-selectable-list", p),
		expandedKeys: o,
		defaultExpandedKeys: s,
		allowsMultipleExpanded: u,
		onExpandedChange: (e) => l?.([...e].map(String)),
		children: /* @__PURE__ */ c(h.Provider, {
			value: {
				chosen: y,
				choose: (e, t) => {
					let r = y.filter((t) => t !== e), a = t ? [...r, e] : r;
					n === void 0 && v(a), i?.(a);
				},
				isDisabled: d
			},
			children: /* @__PURE__ */ c("ul", {
				"aria-label": t,
				className: "kit-list kit-selectable-list__list",
				children: f
			})
		})
	});
}
var v = (e) => u.toArray(e).some((e) => f(e) && e.type === S), y = (e) => `${e}\u0000kit-selectable-list-closed`;
function b({ id: n, textValue: a, isDisabled: o = !1, isExpandable: s, children: u, className: d, ref: f }) {
	let { chosen: m, choose: _, isDisabled: b } = p(h), x = m.includes(n), S = b || o, C = s ?? v(u);
	return /* @__PURE__ */ c("li", {
		ref: f,
		className: e("kit-list-item", "kit-selectable-list-item", d),
		"data-selected": x || void 0,
		"data-disabled": S || void 0,
		"data-expandable": C || void 0,
		children: /* @__PURE__ */ l(i, {
			id: C ? n : y(n),
			className: "kit-selectable-list-item__disclosure",
			children: [/* @__PURE__ */ c(r, {
				className: "kit-checkbox kit-selectable-list-item__check",
				"aria-label": a,
				isSelected: x,
				isDisabled: S,
				onChange: (e) => _(n, e),
				children: /* @__PURE__ */ c("span", {
					className: "kit-checkbox__box",
					children: x && /* @__PURE__ */ c(t, {
						kind: "check",
						className: "kit-checkbox__mark"
					})
				})
			}), /* @__PURE__ */ c(g.Provider, {
				value: {
					name: a,
					isExpandable: C
				},
				children: u
			})]
		})
	});
}
function x({ children: r, className: i }) {
	let { name: a, isExpandable: o } = p(g);
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("div", {
		className: e("kit-selectable-list-item__summary", i),
		children: r
	}), o && /* @__PURE__ */ c(n, {
		slot: "trigger",
		className: "kit-selectable-list-item__trigger",
		"aria-label": a,
		children: /* @__PURE__ */ c(t, {
			kind: "chevron",
			className: "kit-selectable-list-item__chevron"
		})
	})] });
}
function S({ children: t, className: n }) {
	let { isExpandable: r } = p(g);
	return r ? /* @__PURE__ */ c(o, {
		className: e("kit-selectable-list-item__panel", n),
		children: t
	}) : /* @__PURE__ */ c(s, {});
}
var C = /*#__PURE__*/ Object.assign(_, {
	Item: b,
	Summary: x,
	Panel: S
});
export { C as SelectableList };
