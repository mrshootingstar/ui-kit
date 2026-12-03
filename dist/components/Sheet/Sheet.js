"use client";
import { cx as e } from "../../internal/cx.js";
import { useMeasuredThemeBoundary as t } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as n } from "../../adapters/index.js";
import { Dialog as r, DialogTrigger as i, Heading as a, Modal as o, ModalOverlay as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
// src/components/Sheet/Sheet.tsx
function d({ title: i, closeAction: d, actions: f, children: p, className: m, isDismissable: h = !0, ref: g, ..._ }) {
	let [v, y, b] = t(n);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("span", {
		ref: v,
		className: "kit-sheet__anchor",
		hidden: !0
	}), b && /* @__PURE__ */ l(s, {
		..._,
		ref: g,
		isDismissable: h,
		className: "kit-sheet__scrim",
		UNSTABLE_portalContainer: y,
		children: /* @__PURE__ */ l(o, {
			className: e("kit-sheet", m),
			children: /* @__PURE__ */ u(r, {
				className: "kit-sheet__surface",
				children: [
					/* @__PURE__ */ u("div", {
						className: "kit-sheet__header",
						children: [/* @__PURE__ */ l(a, {
							slot: "title",
							className: "kit-sheet__title",
							children: i
						}), d !== void 0 && /* @__PURE__ */ l("div", {
							className: "kit-sheet__close",
							children: d
						})]
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-sheet__content",
						children: p
					}),
					f !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-sheet__actions",
						children: f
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
