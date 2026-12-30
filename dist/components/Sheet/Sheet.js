"use client";
import { cx as e } from "../../internal/cx.js";
import { useMeasuredThemeBoundary as t } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as n } from "../../adapters/index.js";
import { Dialog as r, DialogTrigger as i, Heading as a, Modal as o, ModalOverlay as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
// src/components/Sheet/Sheet.tsx
function d({ title: i, size: d = "default", pinned: f, closeAction: p, headerActions: m, actions: h, children: g, className: _, isDismissable: v = !0, ref: y, ...b }) {
	let [x, S, C] = t(n);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("span", {
		ref: x,
		className: "kit-sheet__anchor",
		hidden: !0
	}), C && /* @__PURE__ */ l(s, {
		...b,
		ref: y,
		isDismissable: v,
		className: "kit-sheet__scrim",
		UNSTABLE_portalContainer: S,
		children: /* @__PURE__ */ l(o, {
			className: e("kit-sheet", _),
			"data-size": d === "default" ? void 0 : d,
			children: /* @__PURE__ */ u(r, {
				className: "kit-sheet__surface",
				children: [
					/* @__PURE__ */ u("div", {
						className: "kit-sheet__header",
						children: [
							/* @__PURE__ */ l(a, {
								slot: "title",
								className: "kit-sheet__title",
								children: i
							}),
							m !== void 0 && /* @__PURE__ */ l("div", {
								className: "kit-sheet__header-actions",
								children: m
							}),
							p !== void 0 && /* @__PURE__ */ l("div", {
								className: "kit-sheet__close",
								children: p
							})
						]
					}),
					f !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-sheet__pinned",
						children: f
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-sheet__content",
						tabIndex: d === "viewport" ? 0 : void 0,
						children: g
					}),
					h !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-sheet__actions",
						children: h
					})
				]
			})
		})
	})] });
}
function f(e) {
	return /* @__PURE__ */ l(i, { ...e });
}
var p = /*#__PURE__*/ Object.assign(d, { Trigger: f });
export { p as Sheet };
