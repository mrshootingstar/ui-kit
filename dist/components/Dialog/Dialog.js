"use client";
import { cx as e } from "../../internal/cx.js";
import { useMeasuredThemeBoundary as t } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as n } from "../../adapters/index.js";
import { Dialog as r, DialogTrigger as i, Heading as a, Modal as o, ModalOverlay as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
import { useId as d } from "react";
// src/components/Dialog/Dialog.tsx
function f({ title: i, actions: f, role: p = "dialog", description: m, children: h, className: g, isDismissable: _, ref: v, ...y }) {
	let [b, x, S] = t(n), C = d(), w = m != null;
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("span", {
		ref: b,
		className: "kit-dialog__anchor",
		hidden: !0
	}), S && /* @__PURE__ */ l(s, {
		...y,
		ref: v,
		isDismissable: _ ?? p === "dialog",
		className: "kit-dialog__scrim",
		UNSTABLE_portalContainer: x,
		children: /* @__PURE__ */ l(o, {
			className: e("kit-dialog", g),
			children: /* @__PURE__ */ u(r, {
				role: p,
				className: "kit-dialog__surface",
				"aria-describedby": w ? C : void 0,
				children: [
					/* @__PURE__ */ l(a, {
						slot: "title",
						className: "kit-dialog__title",
						children: i
					}),
					w && /* @__PURE__ */ l("div", {
						id: C,
						className: "kit-dialog__description",
						children: m
					}),
					h !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-dialog__content",
						children: h
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-dialog__actions",
						children: f
					})
				]
			})
		})
	})] });
}
function p(e) {
	return /* @__PURE__ */ l(i, { ...e });
}
var m = /*#__PURE__*/ Object.assign(f, { Trigger: p });
export { m as Dialog };
