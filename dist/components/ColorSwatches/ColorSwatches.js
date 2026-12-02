"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { ListBox as n, ListBoxItem as r } from "react-aria-components";
import { Fragment as i, jsx as a, jsxs as o } from "react/jsx-runtime";
import { useId as s } from "react";
// src/components/ColorSwatches/ColorSwatches.tsx
var c = (e) => e === "all" ? void 0 : [...e].map(String)[0];
function l({ swatch: e }) {
	let n = {
		"--_kit-color-swatches-fill": e.color,
		"--_kit-color-swatches-on-fill": e.onColor
	};
	return /* @__PURE__ */ a(r, {
		id: e.id,
		textValue: e.label,
		"aria-label": e.label,
		className: "kit-color-swatches__swatch",
		style: n,
		children: ({ isSelected: n }) => /* @__PURE__ */ o(i, { children: [n && /* @__PURE__ */ a(t, {
			kind: "check",
			className: "kit-color-swatches__check"
		}), /* @__PURE__ */ a("span", {
			className: "kit-color-swatches__tooltip",
			"aria-hidden": "true",
			children: e.label
		})] })
	});
}
function u({ label: t, swatches: r, value: i, defaultValue: u, onChange: d, isDisabled: f, className: p, ref: m, "aria-label": h, "aria-labelledby": g }) {
	let _ = s();
	return /* @__PURE__ */ o("div", {
		ref: m,
		className: e("kit-color-swatches", p),
		"data-disabled": f || void 0,
		children: [t !== void 0 && /* @__PURE__ */ a("span", {
			id: _,
			className: "kit-color-swatches__label",
			children: t
		}), /* @__PURE__ */ a(n, {
			layout: "grid",
			selectionMode: "single",
			disallowEmptySelection: !0,
			"aria-label": h,
			"aria-labelledby": t === void 0 ? g : _,
			selectedKeys: i === void 0 ? void 0 : [i],
			defaultSelectedKeys: u === void 0 ? void 0 : [u],
			onSelectionChange: (e) => {
				let t = c(e);
				t !== void 0 && d?.(t);
			},
			disabledKeys: f ? r.map((e) => e.id) : void 0,
			className: "kit-color-swatches__list",
			children: r.map((e) => /* @__PURE__ */ a(l, { swatch: e }, e.id))
		})]
	});
}
export { u as ColorSwatches };
