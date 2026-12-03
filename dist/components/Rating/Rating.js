"use client";
import { browserFocus as e } from "../../adapters/index.js";
import { cx as t } from "../../internal/cx.js";
import { FieldLabel as n, FieldSupport as r } from "../../internal/Field.js";
import { Radio as i, RadioGroup as a, VisuallyHidden as o } from "react-aria-components";
import { jsx as s, jsxs as c } from "react/jsx-runtime";
import { useRef as l, useState as u } from "react";
// src/components/Rating/Rating.tsx
var d = {
	label: "kit-rating__label",
	required: "kit-rating__required",
	description: "kit-rating__description",
	error: "kit-rating__error"
}, f = (e, t) => `${e} of ${t}`;
function p(e, t, n, r, i) {
	let a = e.key === "Home" ? 1 : e.key === "End" ? t : void 0;
	a !== void 0 && (e.preventDefault(), r.moveTo(n[a - 1] ?? null), i?.(a));
}
function m({ label: m, max: h = 5, value: g, defaultValue: _ = null, onChange: v, icon: y, selectedIcon: b, valueText: x = f, showValue: S, description: C, error: w, isInvalid: T, isDisabled: E, isReadOnly: D, requiredLabel: O = "required", className: k, ...A }) {
	let [j, M] = u(_), [N, P] = u(null), F = l([]), I = g === void 0 ? j : g, L = E || D ? null : N, R = L ?? I ?? 0, z = (e) => {
		g === void 0 && M(e), v?.(e);
	};
	return /* @__PURE__ */ c(a, {
		...A,
		orientation: "horizontal",
		value: I === null ? null : String(I),
		onChange: (e) => z(Number(e)),
		isInvalid: T || !!w || void 0,
		isDisabled: E,
		isReadOnly: D,
		className: t("kit-rating", k),
		children: [
			m !== void 0 && /* @__PURE__ */ s(n, {
				classes: d,
				isRequired: A.isRequired,
				requiredLabel: O,
				children: m
			}),
			/* @__PURE__ */ c("div", {
				className: "kit-rating__row",
				onKeyDown: (t) => {
					E || p(t, h, F.current, e, D ? void 0 : z);
				},
				children: [/* @__PURE__ */ s("div", {
					className: "kit-rating__items",
					children: Array.from({ length: h }, (e, t) => {
						let n = t + 1, r = n <= R;
						return /* @__PURE__ */ c(i, {
							value: String(n),
							inputRef: (e) => {
								F.current[t] = e;
							},
							onHoverStart: () => P(n),
							onHoverEnd: () => P((e) => e === n ? null : e),
							className: "kit-rating__item",
							"data-filled": r || void 0,
							"data-preview": L !== null && r || void 0,
							children: [/* @__PURE__ */ s("span", {
								className: "kit-rating__icon",
								"aria-hidden": "true",
								children: r ? b : y
							}), /* @__PURE__ */ s(o, { children: x(n, h) })]
						}, n);
					})
				}), S && I !== null && /* @__PURE__ */ s("span", {
					className: "kit-rating__value",
					"aria-hidden": "true",
					children: x(I, h)
				})]
			}),
			/* @__PURE__ */ s(r, {
				classes: d,
				description: C,
				error: w
			})
		]
	});
}
export { m as Rating };
