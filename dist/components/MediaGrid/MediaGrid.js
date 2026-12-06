"use client";
import { iconPath as e } from "../../icons.js";
import { cx as t } from "../../internal/cx.js";
import { Checkbox as n, GridList as r, GridListItem as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { Children as c, createContext as l, isValidElement as u, useContext as d, useState as f } from "react";
// src/components/MediaGrid/MediaGrid.tsx
function p(e) {
	return c.toArray(e).flatMap((e) => u(e) && typeof e.props.id == "string" ? [e.props.id] : []);
}
function m(e, t, n) {
	let r = t === "all" ? new Set(n) : new Set(Array.from(t, String)), i = e.filter((e) => r.has(e)), a = (t === "all" ? n : Array.from(t, String)).filter((t) => !e.includes(t) && r.has(t));
	return [...i, ...a];
}
var h = l({
	order: [],
	showOrder: !1,
	disabled: []
});
function g({ label: e, children: n, selectionMode: i = "none", selectedKeys: a, defaultSelectedKeys: s = [], onSelectionChange: c, showOrder: l = !1, onAction: u, disabledKeys: d = [], className: g, ref: _ }) {
	let [v, y] = f(s), b = a ?? v;
	return /* @__PURE__ */ o(h.Provider, {
		value: {
			order: b,
			showOrder: l,
			disabled: d
		},
		children: /* @__PURE__ */ o(r, {
			ref: _,
			"aria-label": e,
			layout: "grid",
			selectionMode: i,
			selectionBehavior: "toggle",
			selectedKeys: b,
			disabledKeys: d,
			disabledBehavior: "selection",
			onSelectionChange: (e) => {
				let t = m(b, e, p(n));
				a === void 0 && y(t), c?.(t);
			},
			onAction: u && ((e) => u(String(e))),
			className: t("kit-media-grid", g),
			"data-selection-mode": i,
			children: n
		})
	});
}
function _({ id: r, label: c, thumb: l, name: u, detail: f, kind: p = "image", disabledReason: m, status: g, className: _ }) {
	let { order: v, showOrder: y, disabled: b } = d(h), x = v.indexOf(r) + 1, S = b.includes(r);
	return /* @__PURE__ */ o(i, {
		id: r,
		textValue: c,
		className: t("kit-media-grid__item", _),
		"data-kind": p,
		"data-unavailable": S || void 0,
		children: ({ selectionMode: t, isSelected: r }) => /* @__PURE__ */ s(a, { children: [
			/* @__PURE__ */ s("span", {
				className: "kit-media-grid__thumb",
				children: [
					l,
					g != null && /* @__PURE__ */ o("span", {
						className: "kit-media-grid__status",
						children: g
					}),
					p === "video" && /* @__PURE__ */ o("span", {
						className: "kit-media-grid__video",
						"aria-hidden": "true",
						children: /* @__PURE__ */ o("svg", {
							viewBox: "0 -960 960 960",
							fill: "currentColor",
							focusable: "false",
							children: /* @__PURE__ */ o("path", { d: e("videocam") })
						})
					})
				]
			}),
			t === "multiple" && /* @__PURE__ */ o(n, {
				slot: "selection",
				className: "kit-media-grid__check",
				children: /* @__PURE__ */ o("span", {
					className: "kit-media-grid__box",
					"aria-hidden": "true",
					children: r && (y && x > 0 ? /* @__PURE__ */ o("span", {
						className: "kit-media-grid__order",
						children: x
					}) : /* @__PURE__ */ o("span", { className: "kit-media-grid__mark" }))
				})
			}),
			(u != null || f != null || S && m != null) && /* @__PURE__ */ s("span", {
				className: "kit-media-grid__caption",
				children: [u != null && /* @__PURE__ */ o("span", {
					className: "kit-media-grid__name",
					children: u
				}), S && m != null ? /* @__PURE__ */ o("span", {
					className: "kit-media-grid__reason",
					children: m
				}) : f != null && /* @__PURE__ */ o("span", {
					className: "kit-media-grid__detail",
					children: f
				})]
			})
		] })
	});
}
var v = /*#__PURE__*/ Object.assign(g, { Item: _ });
export { v as MediaGrid, m as orderSelection };
