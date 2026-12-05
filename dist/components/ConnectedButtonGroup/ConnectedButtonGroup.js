"use client";
import { assignRef as e } from "../../internal/assignRef.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { ToggleButton as r, ToggleButtonGroup as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { useCallback as c, useId as l, useLayoutEffect as u, useState as d } from "react";
// src/components/ConnectedButtonGroup/ConnectedButtonGroup.tsx
function f({ label: n, showLabel: r, description: a, isRequired: f, requiredLabel: p = "required", isInvalid: m, error: h, children: g, className: _, selectionMode: v = "single", onSelectionChange: y, ref: b, ...x }) {
	let S = l(), C = l(), w = !!(m || h), T = w && h ? h : a, E = !!T, D = v === "single", [O, k] = d(null), A = c((t) => {
		k(t), e(b, t);
	}, [b]);
	u(() => {
		if (O) for (let [e, t] of [["aria-required", D && !!f], ["aria-invalid", D && w]]) t ? O.setAttribute(e, "true") : O.removeAttribute(e);
	}, [
		O,
		D,
		f,
		w
	]);
	let j = /* @__PURE__ */ o(i, {
		...x,
		selectionMode: v,
		onSelectionChange: y && ((e) => y(new Set([...e].map(String)))),
		"aria-label": r ? void 0 : n,
		"aria-labelledby": r ? S : void 0,
		"aria-describedby": E ? C : void 0,
		ref: A,
		className: t("kit-connected-button-group", _),
		children: g
	});
	return !r && !E && !w ? j : /* @__PURE__ */ s("div", {
		className: "kit-connected-button-group-field",
		"data-disabled": x.isDisabled || void 0,
		"data-invalid": w || void 0,
		children: [
			r && /* @__PURE__ */ s("span", {
				id: S,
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
			j,
			E && /* @__PURE__ */ o("span", {
				id: C,
				className: w && h ? "kit-connected-button-group-field__error" : "kit-connected-button-group-field__description",
				children: T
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
