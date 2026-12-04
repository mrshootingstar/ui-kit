"use client";
import { ActionTarget as e } from "../../internal/Action.js";
import { cx as t } from "../../internal/cx.js";
import { Fragment as n, jsx as r, jsxs as i } from "react/jsx-runtime";
import { useId as a } from "react";
// src/components/List/List.tsx
function o({ label: e, ordered: n = !1, children: i, className: a, ref: o }) {
	return /* @__PURE__ */ r(n ? "ol" : "ul", {
		ref: o,
		"aria-label": e,
		className: t("kit-list", a),
		children: i
	});
}
function s({ label: o, overline: s, supporting: c, leading: l, trailing: u, action: d, current: f = !1, className: p, ref: m }) {
	let h = a(), g = s === void 0 ? void 0 : `${h}-overline`, _ = c === void 0 ? void 0 : `${h}-supporting`, v = u === void 0 ? void 0 : `${h}-trailing`, y = [
		g,
		_,
		v
	].filter(Boolean).join(" ") || void 0, b = d ? !0 : void 0, x = /* @__PURE__ */ i(n, { children: [
		l !== void 0 && /* @__PURE__ */ r("span", {
			className: "kit-list-item__leading",
			children: l
		}),
		/* @__PURE__ */ i("span", {
			className: "kit-list-item__text",
			children: [
				s !== void 0 && /* @__PURE__ */ r("span", {
					id: g,
					className: "kit-list-item__overline",
					children: s
				}),
				/* @__PURE__ */ r("span", {
					className: "kit-list-item__label",
					children: o
				}),
				c !== void 0 && /* @__PURE__ */ r("span", {
					id: _,
					className: "kit-list-item__supporting",
					children: c
				})
			]
		}),
		u !== void 0 && /* @__PURE__ */ r("span", {
			id: v,
			className: "kit-list-item__trailing",
			children: u
		})
	] });
	return /* @__PURE__ */ i("li", {
		ref: m,
		className: t("kit-list-item", p),
		"data-current": f || void 0,
		"aria-current": !d && f ? "true" : void 0,
		children: [/* @__PURE__ */ r("span", {
			className: "kit-list-item__row",
			"aria-hidden": b,
			children: x
		}), d && /* @__PURE__ */ r(e, {
			action: d,
			className: "kit-list-item__action",
			"aria-describedby": y,
			"aria-current": f ? d.href === void 0 ? "true" : "page" : void 0
		})]
	});
}
export { o as List, s as ListItem };
