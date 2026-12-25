"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n } from "../../internal/Field.js";
import { Mark as r } from "../../internal/Mark.js";
import { useThemeBoundary as i } from "../../internal/useThemeBoundary.js";
import { browserThemeContainer as a } from "../../adapters/index.js";
import { fieldClasses as o } from "./fieldClasses.js";
import { NativeSelectField as s, SelectOption as c } from "./NativeSelect.js";
import { Button as l, ListBox as u, ListBoxItem as d, Popover as f, Select as p, SelectValue as m } from "react-aria-components";
import { Fragment as h, jsx as g, jsxs as _ } from "react/jsx-runtime";
import "react";
// src/components/Select/Select.tsx
function v({ requiredLabel: e = "required", ...t }) {
	return t.native ? /* @__PURE__ */ g(s, {
		...t,
		requiredLabel: e
	}) : /* @__PURE__ */ g(y, {
		...t,
		requiredLabel: e
	});
}
function y({ label: s, description: c, error: d, children: h, onSelectionChange: v, requiredLabel: y, className: b, isInvalid: x, ref: S, ...C }) {
	let [w, T] = i(a, S);
	return /* @__PURE__ */ _(p, {
		...C,
		onSelectionChange: v && ((e) => v(e === null ? null : String(e))),
		ref: w,
		isInvalid: x || !!d || void 0,
		className: e("kit-select", "kit-field", b),
		children: [
			/* @__PURE__ */ _("div", {
				className: e("kit-select__container", "kit-field__container"),
				children: [/* @__PURE__ */ g(t, {
					classes: o,
					isRequired: C.isRequired,
					requiredLabel: y,
					children: s
				}), /* @__PURE__ */ _(l, {
					className: "kit-select__trigger",
					children: [/* @__PURE__ */ g(m, { className: "kit-select__value" }), /* @__PURE__ */ g(r, {
						kind: "chevron",
						className: "kit-select__chevron"
					})]
				})]
			}),
			/* @__PURE__ */ g(n, {
				classes: o,
				description: c,
				error: d
			}),
			/* @__PURE__ */ g(f, {
				className: "kit-select__popover",
				offset: 0,
				UNSTABLE_portalContainer: T,
				children: /* @__PURE__ */ g(u, {
					className: "kit-select__list",
					children: h
				})
			})
		]
	});
}
function b({ children: t, className: n, textValue: i, ...a }) {
	return /* @__PURE__ */ g(d, {
		...a,
		textValue: i ?? (typeof t == "string" ? t : void 0),
		className: e("kit-select__item", n),
		children: ({ isSelected: e }) => /* @__PURE__ */ _(h, { children: [/* @__PURE__ */ g("span", {
			className: "kit-select__item-label",
			children: t
		}), e && /* @__PURE__ */ g(r, {
			kind: "check",
			className: "kit-select__check"
		})] })
	});
}
var x = /*#__PURE__*/ Object.assign(v, {
	Item: b,
	Option: c
});
export { x as Select };
