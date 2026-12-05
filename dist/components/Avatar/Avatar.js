"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
// src/components/Avatar/Avatar.tsx
function n({ initials: n, src: r, label: i, className: a, ref: o }) {
	return /* @__PURE__ */ t("span", {
		...i ? {
			role: "img",
			"aria-label": i
		} : { "aria-hidden": !0 },
		ref: o,
		className: e("kit-avatar", a),
		children: r ? /* @__PURE__ */ t("img", {
			className: "kit-avatar__image",
			src: r,
			alt: ""
		}) : /* @__PURE__ */ t("span", {
			className: "kit-avatar__initials",
			children: n
		})
	});
}
export { n as Avatar };
