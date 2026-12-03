"use client";
import { ActionTarget as e } from "../../internal/Action.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
// src/components/Card/Card.tsx
function a({ variant: a = "filled", action: o, children: s, className: c, ref: l }) {
	let u = o?.isSelected !== void 0;
	return /* @__PURE__ */ i("article", {
		ref: l,
		className: t("kit-card", c),
		"data-variant": a,
		"data-actionable": o ? !0 : void 0,
		"data-selectable": u || void 0,
		"data-selected": o?.isSelected || void 0,
		"data-disabled": o?.isDisabled || void 0,
		children: [
			o && /* @__PURE__ */ r(e, {
				action: o,
				"aria-pressed": o.isSelected,
				isDisabled: o.isDisabled,
				className: "kit-card__action"
			}),
			o?.isSelected && /* @__PURE__ */ r(n, {
				kind: "check",
				className: "kit-card__check"
			}),
			/* @__PURE__ */ r("div", {
				className: "kit-card__content",
				children: s
			})
		]
	});
}
export { a as Card };
