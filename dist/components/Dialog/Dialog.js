"use client";
import { cx as e } from "../../internal/cx.js";
import { useMeasuredThemeBoundary as t } from "../../internal/useMeasuredThemeBoundary.js";
import { browserThemeContainer as n } from "../../adapters/index.js";
import { Dialog as r, DialogTrigger as i, Heading as a, Modal as o, ModalOverlay as s } from "react-aria-components";
import { Fragment as c, jsx as l, jsxs as u } from "react/jsx-runtime";
// src/components/Dialog/Dialog.tsx
function d({ title: i, actions: d, role: f = "dialog", children: p, className: m, isDismissable: h, ref: g, ..._ }) {
	let [v, y, b] = t(n);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("span", {
		ref: v,
		className: "kit-dialog__anchor",
		hidden: !0
	}), b && /* @__PURE__ */ l(s, {
		..._,
		ref: g,
		isDismissable: h ?? f === "dialog",
		className: "kit-dialog__scrim",
		UNSTABLE_portalContainer: y,
		children: /* @__PURE__ */ l(o, {
			className: e("kit-dialog", m),
			children: /* @__PURE__ */ u(r, {
				role: f,
				className: "kit-dialog__surface",
				children: [
					/* @__PURE__ */ l(a, {
						slot: "title",
						className: "kit-dialog__title",
						children: i
					}),
					p !== void 0 && /* @__PURE__ */ l("div", {
						className: "kit-dialog__content",
						children: p
					}),
					/* @__PURE__ */ l("div", {
						className: "kit-dialog__actions",
						children: d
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
export { p as Dialog };
