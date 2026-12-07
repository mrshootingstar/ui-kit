"use client";
import { assignRef as e } from "../../internal/assignRef.js";
import { cx as t } from "../../internal/cx.js";
import { Mark as n } from "../../internal/Mark.js";
import { ToggleButton as r, ToggleButtonGroup as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { Children as c, useCallback as l, useId as u, useLayoutEffect as d, useState as f } from "react";
// src/components/ConnectedButtonGroup/ConnectedButtonGroup.tsx
function p({ label: n, showLabel: r, description: a, isRequired: p, requiredLabel: m = "required", isInvalid: h, error: g, children: _, className: v, selectionMode: y = "single", segmentWidth: b = "content", onSelectionChange: x, ref: S, ...C }) {
	let w = u(), T = u(), E = !!(h || g), D = E && g ? g : a, O = !!D, k = y === "single", A = b === "equal" && C.orientation !== "vertical" ? { "--_kit-connected-button-group-columns": c.toArray(_).length } : void 0, [j, M] = f(null), N = l((t) => {
		M(t), e(S, t);
	}, [S]);
	d(() => {
		if (j) for (let [e, t] of [["aria-required", k && !!p], ["aria-invalid", k && E]]) t ? j.setAttribute(e, "true") : j.removeAttribute(e);
	}, [
		j,
		k,
		p,
		E
	]);
	let P = /* @__PURE__ */ o(i, {
		...C,
		selectionMode: y,
		onSelectionChange: x && ((e) => x(new Set([...e].map(String)))),
		"aria-label": r ? void 0 : n,
		"aria-labelledby": r ? w : void 0,
		"aria-describedby": O ? T : void 0,
		ref: N,
		className: t("kit-connected-button-group", v),
		"data-segment-width": b === "equal" ? "equal" : void 0,
		style: A,
		children: _
	});
	return !r && !O && !E ? P : /* @__PURE__ */ s("div", {
		className: "kit-connected-button-group-field",
		style: A,
		"data-disabled": C.isDisabled || void 0,
		"data-invalid": E || void 0,
		children: [
			r && /* @__PURE__ */ s("span", {
				id: w,
				className: "kit-connected-button-group-field__label",
				children: [
					n,
					p && " ",
					p && /* @__PURE__ */ o("span", {
						className: "kit-field__required kit-connected-button-group-field__required",
						role: "img",
						"aria-label": m,
						children: "*"
					})
				]
			}),
			P,
			O && /* @__PURE__ */ o("span", {
				id: T,
				className: E && g ? "kit-connected-button-group-field__error" : "kit-connected-button-group-field__description",
				children: D
			})
		]
	});
}
function m({ children: e, className: i, ...c }) {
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
var h = /*#__PURE__*/ Object.assign(p, { Item: m });
export { h as ConnectedButtonGroup };
