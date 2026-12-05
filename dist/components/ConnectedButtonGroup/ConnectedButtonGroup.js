"use client";
import { assignRef as e } from "../../internal/assignRef.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { ToggleButton as r, ToggleButtonGroup as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { useCallback as c, useId as l, useLayoutEffect as u, useState as d } from "react";
// src/components/ConnectedButtonGroup/ConnectedButtonGroup.tsx
function f({ label: n, showLabel: r, description: a, isRequired: f, requiredLabel: p = "required", isInvalid: m, error: h, children: g, className: _, selectionMode: v = "single", segmentWidth: y = "content", onSelectionChange: b, ref: x, ...S }) {
	let C = l(), w = l(), T = !!(m || h), E = T && h ? h : a, D = !!E, O = v === "single", [k, A] = d(null), j = c((t) => {
		A(t), e(x, t);
	}, [x]);
	u(() => {
		if (k) for (let [e, t] of [["aria-required", O && !!f], ["aria-invalid", O && T]]) t ? k.setAttribute(e, "true") : k.removeAttribute(e);
	}, [
		k,
		O,
		f,
		T
	]);
	let M = /* @__PURE__ */ o(i, {
		...S,
		selectionMode: v,
		onSelectionChange: b && ((e) => b(new Set([...e].map(String)))),
		"aria-label": r ? void 0 : n,
		"aria-labelledby": r ? C : void 0,
		"aria-describedby": D ? w : void 0,
		ref: j,
		className: t("kit-connected-button-group", _),
		"data-segment-width": y === "equal" ? "equal" : void 0,
		children: g
	});
	return !r && !D && !T ? M : /* @__PURE__ */ s("div", {
		className: "kit-connected-button-group-field",
		"data-disabled": S.isDisabled || void 0,
		"data-invalid": T || void 0,
		children: [
			r && /* @__PURE__ */ s("span", {
				id: C,
				className: "kit-connected-button-group-field__label",
				children: [
					n,
					f && " ",
					f && /* @__PURE__ */ o("span", {
						className: "kit-field__required kit-connected-button-group-field__required",
						role: "img",
						"aria-label": p,
						children: "*"
					})
				]
			}),
			M,
			D && /* @__PURE__ */ o("span", {
				id: w,
				className: T && h ? "kit-connected-button-group-field__error" : "kit-connected-button-group-field__description",
				children: E
			})
		]
	});
}
function p({ children: e, className: i, ...c }) {
	return /* @__PURE__ */ o(r, {
		...c,
		className: t("kit-connected-button", i),
		children: ({ isSelected: t }) => /* @__PURE__ */ s(a, { children: [t && /* @__PURE__ */ o(n, {
			kind: "check",
			className: "kit-connected-button__check"
		}), /* @__PURE__ */ o("span", {
			className: "kit-connected-button__label",
			children: e
		})] })
	});
}
var m = /*#__PURE__*/ Object.assign(f, { Item: p });
export { m as ConnectedButtonGroup };
