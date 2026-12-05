"use client";
import { cx as e } from "./cx.js";
import { jsx as t } from "react/jsx-runtime";
// src/internal/Mark.tsx
var n = "M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h279v60H180v600h600v-279h60v279q0 24-18 42t-42 18H180Zm202-219-42-43 398-398H519v-60h321v321h-60v-218L382-339Z";
function r({ kind: r, className: i }) {
	return /* @__PURE__ */ t("span", {
		className: e("kit-mark", i),
		"data-mark": r,
		"aria-hidden": "true",
		children: r === "open-in-new" && /* @__PURE__ */ t("svg", {
			className: "kit-mark__glyph",
			viewBox: "0 -960 960 960",
			fill: "currentColor",
			focusable: "false",
			children: /* @__PURE__ */ t("path", { d: n })
		})
	});
}
export { r as Mark };
