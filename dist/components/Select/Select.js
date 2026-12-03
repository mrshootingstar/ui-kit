"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { Mark as i } from "../../internal/Mark.js";
import { useThemeBoundary as a } from "../../internal/useThemeBoundary.js";
import { browserFocus as o, browserThemeContainer as s } from "../../adapters/index.js";
import { fieldClasses as c } from "./fieldClasses.js";
import { NativeSelectField as l, SelectOption as u } from "./NativeSelect.js";
import { Button as d, ListBox as f, ListBoxItem as p, Popover as m, Select as h, SelectValue as g } from "react-aria-components";
import { Fragment as _, jsx as v, jsxs as y } from "react/jsx-runtime";
import { useRef as b } from "react";
// src/components/Select/Select.tsx
function x({ requiredLabel: e = "required", ...t }) {
	return t.native ? /* @__PURE__ */ v(l, {
		...t,
		requiredLabel: e
	}) : /* @__PURE__ */ v(S, {
		...t,
		requiredLabel: e
	});
}
function S({ label: l, description: u, error: p, children: _, onSelectionChange: x, requiredLabel: S, className: C, isInvalid: w, ref: T, ...E }) {
	let [D, O] = a(s, T), k = b(null);
	return /* @__PURE__ */ y(h, {
		...E,
		onSelectionChange: x && ((e) => x(e === null ? null : String(e))),
		ref: D,
		isInvalid: w || !!p || void 0,
		className: e("kit-select", "kit-field", C),
		children: [
			/* @__PURE__ */ y("div", {
				className: e("kit-select__container", "kit-field__container"),
				onMouseDown: (e) => r(e, k.current, o),
				children: [/* @__PURE__ */ v(t, {
					classes: c,
					isRequired: E.isRequired,
					requiredLabel: S,
					children: l
				}), /* @__PURE__ */ y(d, {
					ref: k,
					className: "kit-select__trigger",
					children: [/* @__PURE__ */ v(g, { className: "kit-select__value" }), /* @__PURE__ */ v(i, {
						kind: "chevron",
						className: "kit-select__chevron"
					})]
				})]
			}),
			/* @__PURE__ */ v(n, {
				classes: c,
				description: u,
				error: p
			}),
			/* @__PURE__ */ v(m, {
				className: "kit-select__popover",
				offset: 0,
				UNSTABLE_portalContainer: O,
				children: /* @__PURE__ */ v(f, {
					className: "kit-select__list",
					children: _
				})
			})
		]
	});
}
function C({ children: t, className: n, textValue: r, ...a }) {
	return /* @__PURE__ */ v(p, {
		...a,
		textValue: r ?? (typeof t == "string" ? t : void 0),
		className: e("kit-select__item", n),
		children: ({ isSelected: e }) => /* @__PURE__ */ y(_, { children: [/* @__PURE__ */ v("span", {
			className: "kit-select__item-label",
			children: t
		}), e && /* @__PURE__ */ v(i, {
			kind: "check",
			className: "kit-select__check"
		})] })
	});
}
var w = /*#__PURE__*/ Object.assign(x, {
	Item: C,
	Option: u
});
export { w as Select };
