"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Disclosure as r, DisclosureGroup as i, DisclosurePanel as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
import "react";
// src/components/ExpandableList/ExpandableList.tsx
var c = (e) => e === void 0 ? void 0 : e === null ? [] : [e];
function l({ label: t, expandedKey: n, defaultExpandedKey: r, onExpandedChange: a, children: s, className: l, ref: u }) {
	return /* @__PURE__ */ o(i, {
		ref: u,
		className: e("kit-expandable-list", l),
		expandedKeys: c(n),
		defaultExpandedKeys: c(r),
		onExpandedChange: (e) => {
			let [t] = e;
			a?.(t === void 0 ? null : String(t));
		},
		children: /* @__PURE__ */ o("ul", {
			"aria-label": t,
			className: "kit-list kit-expandable-list__list",
			children: s
		})
	});
}
function u({ id: i, label: c, overline: l, supporting: u, leading: d, trailing: f, current: p = !1, children: m, className: h, ref: g, triggerRef: _ }) {
	return /* @__PURE__ */ o("li", {
		ref: g,
		className: e("kit-list-item", "kit-expandable-list-item", h),
		"data-current": p || void 0,
		children: /* @__PURE__ */ s(r, {
			id: i,
			className: "kit-expandable-list-item__disclosure",
			children: [/* @__PURE__ */ s(n, {
				ref: _,
				slot: "trigger",
				className: "kit-expandable-list-item__trigger",
				"aria-current": p ? "true" : void 0,
				children: [
					d !== void 0 && /* @__PURE__ */ o("span", {
						className: "kit-list-item__leading kit-expandable-list-item__leading",
						children: d
					}),
					" ",
					/* @__PURE__ */ s("span", {
						className: "kit-list-item__text kit-expandable-list-item__text",
						children: [
							l !== void 0 && /* @__PURE__ */ o("span", {
								className: "kit-list-item__overline",
								children: l
							}),
							" ",
							/* @__PURE__ */ o("span", {
								className: "kit-list-item__label",
								children: c
							}),
							" ",
							u !== void 0 && /* @__PURE__ */ o("span", {
								className: "kit-list-item__supporting",
								children: u
							})
						]
					}),
					" ",
					f !== void 0 && /* @__PURE__ */ o("span", {
						className: "kit-list-item__trailing kit-expandable-list-item__trailing",
						children: f
					}),
					/* @__PURE__ */ o(t, {
						kind: "chevron",
						className: "kit-expandable-list-item__chevron"
					})
				]
			}), /* @__PURE__ */ o(a, {
				className: "kit-expandable-list-item__panel",
				children: m
			})]
		})
	});
}
export { l as ExpandableList, u as ExpandableListItem };
