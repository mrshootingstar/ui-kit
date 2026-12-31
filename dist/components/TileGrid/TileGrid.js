"use client";
import { cx as e } from "../../internal/cx.js";
import { GridList as t, GridListHeader as n, GridListItem as r, GridListSection as i } from "react-aria-components";
import { jsx as a, jsxs as o } from "react/jsx-runtime";
// src/components/TileGrid/TileGrid.tsx
var s = (e) => /* @__PURE__ */ a("div", {
	...e,
	"aria-current": "true"
});
function c({ label: n, children: r, className: i, ref: o }) {
	return /* @__PURE__ */ a(t, {
		ref: o,
		"aria-label": n,
		layout: "grid",
		className: e("kit-tile-grid", i),
		children: r
	});
}
function l({ id: t, label: n, children: i, icon: c, current: l = !1, next: u = !1, onPress: d, href: f, strip: p, className: m }) {
	return /* @__PURE__ */ o(r, {
		id: t,
		textValue: n,
		onAction: d,
		href: f,
		render: l ? s : void 0,
		className: e("kit-tile-grid__tile", m),
		"data-current": l || void 0,
		"data-next": u || void 0,
		children: [
			c !== void 0 && /* @__PURE__ */ a("span", {
				className: "kit-tile-grid__icon",
				"aria-hidden": "true",
				children: c
			}),
			/* @__PURE__ */ a("span", {
				className: "kit-tile-grid__label",
				children: i
			}),
			p !== void 0 && /* @__PURE__ */ a("span", {
				className: "kit-tile-grid__strip",
				"aria-hidden": "true",
				children: p
			})
		]
	});
}
function u({ title: t, children: r, className: s, ...c }) {
	return /* @__PURE__ */ o(i, {
		...c,
		className: e("kit-tile-grid__section", s),
		children: [/* @__PURE__ */ a(n, {
			className: "kit-tile-grid__title",
			children: t
		}), r]
	});
}
var d = /*#__PURE__*/ Object.assign(c, {
	Tile: l,
	Section: u
});
export { d as TileGrid };
