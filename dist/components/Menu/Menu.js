"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { useMeasuredThemeBoundary as n } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as r } from "../../adapters/index.js";
import { Header as i, Keyboard as a, Menu as o, MenuItem as s, MenuSection as c, MenuTrigger as l, Popover as u, VisuallyHidden as d } from "react-aria-components";
import { Fragment as f, jsx as p, jsxs as m } from "react/jsx-runtime";
import { Children as h, isValidElement as g } from "react";
// src/components/Menu/Menu.tsx
function _(e, t) {
	return h.toArray(e).flatMap((e) => {
		if (!g(e)) return [];
		if (e.type === x) return _(e.props.children, t);
		let n = e.props;
		return e.type === b && !n.isDisabled && !t.has(n.id) ? [n.id] : [];
	});
}
var v = (e, t, n = []) => new Set(e === "all" ? _(t, new Set(n)) : [...e].map(String));
function y({ trigger: t, isOpen: i, defaultOpen: a, onOpenChange: s, onAction: c, onSelectionChange: d, className: f, ref: h, ...g }) {
	let [_, y, b] = n(r);
	return /* @__PURE__ */ m(l, {
		isOpen: i,
		defaultOpen: a,
		onOpenChange: s,
		children: [
			/* @__PURE__ */ p("span", {
				ref: _,
				className: "kit-menu__anchor",
				hidden: !0
			}),
			t,
			b && /* @__PURE__ */ p(u, {
				className: "kit-menu__popover",
				offset: 0,
				UNSTABLE_portalContainer: y,
				children: /* @__PURE__ */ p(o, {
					...g,
					onAction: c && ((e) => c(String(e))),
					onSelectionChange: d && ((e) => d(v(e, g.children, g.disabledKeys))),
					ref: h,
					className: e("kit-menu", f)
				})
			})
		]
	});
}
function b({ children: n, icon: r, shortcut: i, className: o, textValue: c, href: l, target: u, rel: h, newTabLabel: g = "opens in a new tab", ..._ }) {
	let v = l !== void 0 && u === "_blank", y = l === void 0 ? {} : {
		href: l,
		target: u,
		rel: h ?? (v ? "noopener noreferrer" : void 0)
	};
	return /* @__PURE__ */ p(s, {
		..._,
		...y,
		textValue: c ?? (typeof n == "string" ? n : void 0),
		className: e("kit-menu__item", o),
		children: ({ isSelected: e, selectionMode: o }) => /* @__PURE__ */ m(f, { children: [
			o !== "none" && /* @__PURE__ */ p("span", {
				className: "kit-menu__check",
				"aria-hidden": "true",
				children: e && /* @__PURE__ */ p(t, { kind: "check" })
			}),
			r && /* @__PURE__ */ p("span", {
				className: "kit-menu__icon",
				"aria-hidden": "true",
				children: r
			}),
			/* @__PURE__ */ m("span", {
				className: "kit-menu__label",
				children: [n, v && /* @__PURE__ */ p(d, {
					elementType: "span",
					children: ` ${g}`
				})]
			}),
			i && /* @__PURE__ */ p(a, {
				className: "kit-menu__shortcut",
				children: i
			}),
			v && /* @__PURE__ */ p("span", {
				className: "kit-menu__new-tab",
				"aria-hidden": "true",
				children: /* @__PURE__ */ p(t, { kind: "open-in-new" })
			})
		] })
	});
}
function x({ title: t, children: n, className: r, ...a }) {
	return /* @__PURE__ */ m(c, {
		...a,
		className: e("kit-menu__section", r),
		children: [/* @__PURE__ */ p(i, {
			className: "kit-menu__header",
			children: t
		}), n]
	});
}
var S = /*#__PURE__*/ Object.assign(y, {
	Item: b,
	Section: x
});
export { S as Menu };
