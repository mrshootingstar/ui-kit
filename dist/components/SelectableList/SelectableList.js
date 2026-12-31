"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Checkbox as r, Disclosure as i, DisclosureGroup as a, DisclosurePanel as o, DisclosureStateContext as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
import { Children as d, createContext as f, isValidElement as p, useContext as m, useLayoutEffect as h, useRef as g, useState as _ } from "react";
// src/components/SelectableList/SelectableList.tsx
var v = f({
	chosen: [],
	choose: () => {},
	isDisabled: !1
}), y = f({
	name: "",
	isExpandable: !0,
	isMounted: { current: !1 }
});
function b({ label: t, selectedKeys: n, defaultSelectedKeys: r, onSelectionChange: i, expandedKeys: o, defaultExpandedKeys: s, onExpandedChange: c, allowsMultipleExpanded: u = !1, isDisabled: d = !1, openIndicator: f = "down", children: p, className: m, ref: h }) {
	let [g, y] = _(r ?? []), b = n ?? g;
	return /* @__PURE__ */ l(a, {
		ref: h,
		className: e("kit-selectable-list", m),
		"data-open-indicator": f === "end" ? "end" : void 0,
		expandedKeys: o,
		defaultExpandedKeys: s,
		allowsMultipleExpanded: u,
		onExpandedChange: (e) => c?.([...e].map(String)),
		children: /* @__PURE__ */ l(v.Provider, {
			value: {
				chosen: b,
				choose: (e, t) => {
					let r = b.filter((t) => t !== e), a = t ? [...r, e] : r;
					n === void 0 && y(a), i?.(a);
				},
				isDisabled: d
			},
			children: /* @__PURE__ */ l("ul", {
				"aria-label": t,
				className: "kit-list kit-selectable-list__list",
				children: p
			})
		})
	});
}
var x = (e) => d.toArray(e).some((e) => p(e) && e.type === T), S = (e) => `${e}\u0000kit-selectable-list-closed`;
function C({ id: n, textValue: a, isDisabled: o = !1, isExpandable: s, children: c, className: d, ref: f }) {
	let { chosen: p, choose: _, isDisabled: b } = m(v), C = p.includes(n), w = b || o, T = s ?? x(c), E = g(!1);
	return h(() => (E.current = !0, () => {
		E.current = !1;
	}), []), /* @__PURE__ */ l("li", {
		ref: f,
		className: e("kit-list-item", "kit-selectable-list-item", d),
		"data-selected": C || void 0,
		"data-disabled": w || void 0,
		"data-expandable": T || void 0,
		children: /* @__PURE__ */ u(i, {
			id: T ? n : S(n),
			className: "kit-selectable-list-item__disclosure",
			children: [/* @__PURE__ */ l(r, {
				className: "kit-checkbox kit-selectable-list-item__check",
				"aria-label": a,
				isSelected: C,
				isDisabled: w,
				onChange: (e) => _(n, e),
				children: /* @__PURE__ */ l("span", {
					className: "kit-checkbox__box",
					children: C && /* @__PURE__ */ l(t, {
						kind: "check",
						className: "kit-checkbox__mark"
					})
				})
			}), /* @__PURE__ */ l(y.Provider, {
				value: {
					name: a,
					isExpandable: T,
					isMounted: E
				},
				children: c
			})]
		})
	});
}
function w({ children: r, className: i }) {
	let { name: a, isExpandable: o } = m(y);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("div", {
		className: e("kit-selectable-list-item__summary", i),
		children: r
	}), o && /* @__PURE__ */ l(n, {
		slot: "trigger",
		className: "kit-selectable-list-item__trigger",
		"aria-label": a,
		children: /* @__PURE__ */ l(t, {
			kind: "chevron",
			className: "kit-selectable-list-item__chevron"
		})
	})] });
}
function T({ children: e, className: t }) {
	let { isExpandable: n } = m(y);
	return n ? /* @__PURE__ */ l(E, {
		className: t,
		children: e
	}) : /* @__PURE__ */ l(c, {});
}
function E({ children: t, className: n }) {
	let { isMounted: r } = m(y), i = m(s), a = g(i), c = g(null);
	return h(() => {
		a.current = i;
	}), h(() => {
		let e = c.current;
		if (!e || !r.current) return;
		a.current?.isExpanded || (e.setAttribute("hidden", "until-found"), e.style.setProperty("--disclosure-panel-width", "0px"), e.style.setProperty("--disclosure-panel-height", "0px"));
		let t = () => a.current?.expand();
		return e.addEventListener("beforematch", t), () => e.removeEventListener("beforematch", t);
	}, [r]), /* @__PURE__ */ l(o, {
		ref: c,
		className: e("kit-selectable-list-item__panel", n),
		children: t
	});
}
var D = /*#__PURE__*/ Object.assign(b, {
	Item: C,
	Summary: w,
	Panel: T
});
export { D as SelectableList };
