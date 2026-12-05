"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { useMeasuredThemeBoundary as n } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as r } from "../../adapters/index.js";
import { Header as i, Keyboard as a, Menu as o, MenuItem as s, MenuSection as c, MenuTrigger as l, Popover as u } from "react-aria-components";
import { Fragment as d, jsx as f, jsxs as p } from "react/jsx-runtime";
import { Children as m, isValidElement as h } from "react";
// src/components/Menu/Menu.tsx
function g(e, t) {
	return m.toArray(e).flatMap((e) => {
		if (!h(e)) return [];
		if (e.type === b) return g(e.props.children, t);
		let n = e.props;
		return e.type === y && !n.isDisabled && !t.has(n.id) ? [n.id] : [];
	});
}
var _ = (e, t, n = []) => new Set(e === "all" ? g(t, new Set(n)) : [...e].map(String));
function v({ trigger: t, isOpen: i, defaultOpen: a, onOpenChange: s, onAction: c, onSelectionChange: d, className: m, ref: h, ...g }) {
	let [v, y, b] = n(r);
	return /* @__PURE__ */ p(l, {
		isOpen: i,
		defaultOpen: a,
		onOpenChange: s,
		children: [
			/* @__PURE__ */ f("span", {
				ref: v,
				className: "kit-menu__anchor",
				hidden: !0
			}),
			t,
			b && /* @__PURE__ */ f(u, {
				className: "kit-menu__popover",
				offset: 0,
				UNSTABLE_portalContainer: y,
				children: /* @__PURE__ */ f(o, {
					...g,
					onAction: c && ((e) => c(String(e))),
					onSelectionChange: d && ((e) => d(_(e, g.children, g.disabledKeys))),
					ref: h,
					className: e("kit-menu", m)
				})
			})
		]
	});
}
function y({ children: n, icon: r, shortcut: i, className: o, textValue: c, ...l }) {
	return /* @__PURE__ */ f(s, {
		...l,
		textValue: c ?? (typeof n == "string" ? n : void 0),
		className: e("kit-menu__item", o),
		children: ({ isSelected: e, selectionMode: o }) => /* @__PURE__ */ p(d, { children: [
			o !== "none" && /* @__PURE__ */ f("span", {
				className: "kit-menu__check",
				"aria-hidden": "true",
				children: e && /* @__PURE__ */ f(t, { kind: "check" })
			}),
			r && /* @__PURE__ */ f("span", {
				className: "kit-menu__icon",
				"aria-hidden": "true",
				children: r
			}),
			/* @__PURE__ */ f("span", {
				className: "kit-menu__label",
				children: n
			}),
			i && /* @__PURE__ */ f(a, {
				className: "kit-menu__shortcut",
				children: i
			})
		] })
	});
}
function b({ title: t, children: n, className: r, ...a }) {
	return /* @__PURE__ */ p(c, {
		...a,
		className: e("kit-menu__section", r),
		children: [/* @__PURE__ */ f(i, {
			className: "kit-menu__header",
			children: t
		}), n]
	});
}
var x = /*#__PURE__*/ Object.assign(v, {
	Item: y,
	Section: b
});
export { x as Menu };
