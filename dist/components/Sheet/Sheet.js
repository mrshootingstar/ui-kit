"use client";
import { cx as e } from "../../internal/cx.js";
import { useMeasuredThemeBoundary as t } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as n } from "../../adapters/index.js";
import { Dialog as r, DialogTrigger as i, Heading as a, Modal as o, ModalOverlay as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
// src/components/Sheet/Sheet.tsx
function d({ title: i, size: d = "default", pinned: f, closeAction: p, actions: m, children: h, className: g, isDismissable: _ = !0, ref: v, ...y }) {
	let [b, x, S] = t(n);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("span", {
		ref: b,
		className: "kit-sheet__anchor",
		hidden: !0
	}), S && /* @__PURE__ */ l(s, {
		...y,
		ref: v,
		isDismissable: _,
		className: "kit-sheet__scrim",
		UNSTABLE_portalContainer: x,
		children: /* @__PURE__ */ l(o, {
			className: e("kit-sheet", g),
			"data-size": d === "full" ? "full" : void 0,
			children: /* @__PURE__ */ u(r, {
				className: "kit-sheet__surface",
				children: [
					/* @__PURE__ */ u("div", {
						className: "kit-sheet__header",
						children: [/* @__PURE__ */ l(a, {
							slot: "title",
							className: "kit-sheet__title",
							children: i
						}), p !== void 0 && /* @__PURE__ */ l("div", {
							className: "kit-sheet__close",
							children: p
						})]
					}),
					f !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-sheet__pinned",
						children: f
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-sheet__content",
						children: h
					}),
					m !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-sheet__actions",
						children: m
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
