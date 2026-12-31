"use client";
import "../../icons.js";
import { cx as e } from "../../internal/cx.js";
import { Checkbox as t, GridList as n, GridListItem as r } from "react-aria-components";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
import { Children as s, createContext as c, isValidElement as l, useContext as u, useState as d } from "react";
// src/components/MediaGrid/MediaGrid.tsx
function f(e) {
	return s.toArray(e).flatMap((e) => l(e) && typeof e.props.id == "string" ? [e.props.id] : []);
}
function p(e, t, n) {
	let r = t === "all" ? new Set(n) : new Set(Array.from(t, String)), i = e.filter((e) => r.has(e)), a = (t === "all" ? n : Array.from(t, String)).filter((t) => !e.includes(t) && r.has(t));
	return [...i, ...a];
}
var m = c({
	order: [],
	showOrder: !1,
	disabled: []
});
function h({ label: t, children: r, selectionMode: i = "none", selectedKeys: o, defaultSelectedKeys: s = [], onSelectionChange: c, showOrder: l = !1, onAction: u, disabledKeys: h = [], className: g, ref: _ }) {
	let [v, y] = d(s), b = o ?? v;
	return /* @__PURE__ */ a(m.Provider, {
		value: {
			order: b,
			showOrder: l,
			disabled: h
		},
		children: /* @__PURE__ */ a(n, {
			ref: _,
			"aria-label": t,
			layout: "grid",
			selectionMode: i,
			selectionBehavior: "toggle",
			selectedKeys: b,
			disabledKeys: h,
			disabledBehavior: "selection",
			onSelectionChange: (e) => {
				let t = p(b, e, f(r));
				o === void 0 && y(t), c?.(t);
			},
			onAction: u && ((e) => u(String(e))),
			className: e("kit-media-grid", g),
			"data-selection-mode": i,
			children: r
		})
	});
}
function g({ id: n, label: s, thumb: c, name: l, detail: d, kind: f = "image", disabledReason: p, status: h, className: g }) {
	let { order: _, showOrder: v, disabled: y } = u(m), b = _.indexOf(n) + 1, x = y.includes(n);
	return /* @__PURE__ */ a(r, {
		id: n,
		textValue: s,
		className: e("kit-media-grid__item", g),
		"data-kind": f,
		"data-unavailable": x || void 0,
		children: ({ selectionMode: e, isSelected: n }) => /* @__PURE__ */ o(i, { children: [
			/* @__PURE__ */ o("span", {
				className: "kit-media-grid__thumb",
				children: [
					c,
					h != null && /* @__PURE__ */ a("span", {
						className: "kit-media-grid__status",
						children: h
					}),
					f === "video" && /* @__PURE__ */ a("span", {
						className: "kit-media-grid__video",
						"aria-hidden": "true",
						children: /* @__PURE__ */ a("svg", {
							viewBox: "0 -960 960 960",
							fill: "currentColor",
							focusable: "false",
							children: /* @__PURE__ */ a("path", { d: "M140-160q-24 0-42-18t-18-42v-520q0-24 18-42t42-18h520q24 0 42 18t18 42v215l160-160v410L720-435v215q0 24-18 42t-42 18H140Zm0-60h520v-520H140v520Zm0 0v-520 520Z" })
						})
					})
				]
			}),
			e === "multiple" && /* @__PURE__ */ a(t, {
				slot: "selection",
				className: "kit-media-grid__check",
				children: /* @__PURE__ */ a("span", {
					className: "kit-media-grid__box",
					"aria-hidden": "true",
					children: n && (v && b > 0 ? /* @__PURE__ */ a("span", {
						className: "kit-media-grid__order",
						children: b
					}) : /* @__PURE__ */ a("span", { className: "kit-media-grid__mark" }))
				})
			}),
			(l != null || d != null || x && p != null) && /* @__PURE__ */ o("span", {
				className: "kit-media-grid__caption",
				children: [l != null && /* @__PURE__ */ a("span", {
					className: "kit-media-grid__name",
					children: l
				}), x && p != null ? /* @__PURE__ */ a("span", {
					className: "kit-media-grid__reason",
					children: p
				}) : d != null && /* @__PURE__ */ a("span", {
					className: "kit-media-grid__detail",
					children: d
				})]
			})
		] })
	});
}
var _ = /*#__PURE__*/ Object.assign(h, { Item: g });
export { _ as MediaGrid, p as orderSelection };
