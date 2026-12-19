"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Checkbox as r, Disclosure as i, DisclosureGroup as a, DisclosurePanel as o } from "react-aria-components";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
import { createContext as u, useContext as d, useState as f } from "react";
// src/components/SelectableList/SelectableList.tsx
var p = u({
	chosen: [],
	choose: () => {}
}), m = u({ name: "" });
function h({ label: t, selectedKeys: n, defaultSelectedKeys: r, onSelectionChange: i, expandedKeys: o, defaultExpandedKeys: s, onExpandedChange: l, allowsMultipleExpanded: u = !1, children: d, className: m, ref: h }) {
	let [g, _] = f(r ?? []), v = n ?? g;
	return /* @__PURE__ */ c(a, {
		ref: h,
		className: e("kit-selectable-list", m),
		expandedKeys: o,
		defaultExpandedKeys: s,
		allowsMultipleExpanded: u,
		onExpandedChange: (e) => l?.([...e].map(String)),
		children: /* @__PURE__ */ c(p.Provider, {
			value: {
				chosen: v,
				choose: (e, t) => {
					let r = v.filter((t) => t !== e), a = t ? [...r, e] : r;
					n === void 0 && _(a), i?.(a);
				}
			},
			children: /* @__PURE__ */ c("ul", {
				"aria-label": t,
				className: "kit-list kit-selectable-list__list",
				children: d
			})
		})
	});
}
function g({ id: n, textValue: a, children: o, className: s, ref: u }) {
	let { chosen: f, choose: h } = d(p), g = f.includes(n);
	return /* @__PURE__ */ c("li", {
		ref: u,
		className: e("kit-list-item", "kit-selectable-list-item", s),
		"data-selected": g || void 0,
		children: /* @__PURE__ */ l(i, {
			id: n,
			className: "kit-selectable-list-item__disclosure",
			children: [/* @__PURE__ */ c(r, {
				className: "kit-checkbox kit-selectable-list-item__check",
				"aria-label": a,
				isSelected: g,
				onChange: (e) => h(n, e),
				children: /* @__PURE__ */ c("span", {
					className: "kit-checkbox__box",
					children: g && /* @__PURE__ */ c(t, {
						kind: "check",
						className: "kit-checkbox__mark"
					})
				})
			}), /* @__PURE__ */ c(m.Provider, {
				value: { name: a },
				children: o
			})]
		})
	});
}
function _({ children: r, className: i }) {
	let { name: a } = d(m);
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("div", {
		className: e("kit-selectable-list-item__summary", i),
		children: r
	}), /* @__PURE__ */ c(n, {
		slot: "trigger",
		className: "kit-selectable-list-item__trigger",
		"aria-label": a,
		children: /* @__PURE__ */ c(t, {
			kind: "chevron",
			className: "kit-selectable-list-item__chevron"
		})
	})] });
}
function v({ children: t, className: n }) {
	return /* @__PURE__ */ c(o, {
		className: e("kit-selectable-list-item__panel", n),
		children: t
	});
}
var y = /*#__PURE__*/ Object.assign(h, {
	Item: g,
	Summary: _,
	Panel: v
});
export { y as SelectableList };
