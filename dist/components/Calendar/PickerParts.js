"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t } from "../../internal/Field.js";
import { Mark as n } from "../../internal/Mark.js";
import { Button as r, Dialog as i, Group as a, Popover as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
// src/components/Calendar/PickerParts.tsx
var l = {
	label: "kit-date-picker__label",
	required: "kit-date-picker__required",
	description: "kit-date-picker__description",
	error: "kit-date-picker__error"
};
function u({ label: i, isRequired: o, requiredLabel: u, icon: d, calendarLabel: f, children: p }) {
	return /* @__PURE__ */ c(a, {
		className: e("kit-date-picker__container", "kit-field__container"),
		children: [/* @__PURE__ */ c("div", {
			className: "kit-date-picker__value",
			children: [i !== void 0 && /* @__PURE__ */ s(t, {
				classes: l,
				isRequired: o,
				requiredLabel: u,
				children: i
			}), /* @__PURE__ */ s("div", {
				className: "kit-date-picker__inputs",
				children: p
			})]
		}), /* @__PURE__ */ s(r, {
			className: "kit-date-picker__button",
			"aria-label": f,
			children: d ?? /* @__PURE__ */ s(n, {
				kind: "chevron",
				className: "kit-date-picker__chevron"
			})
		})]
	});
}
function d({ boundary: e, isMeasured: t, children: n }) {
	return t ? /* @__PURE__ */ s(o, {
		className: "kit-date-picker__popover",
		offset: 0,
		placement: "bottom start",
		UNSTABLE_portalContainer: e,
		children: /* @__PURE__ */ s(i, {
			className: "kit-date-picker__dialog",
			children: n
		})
	}) : null;
}
export { u as PickerField, d as PickerPopover, l as pickerClasses };
