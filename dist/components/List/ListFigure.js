"use client";
import { cx as e } from "../../internal/cx.js";
import { jsx as t } from "react/jsx-runtime";
// src/components/List/ListFigure.tsx
function n({ children: n, className: r, ref: i }) {
	return /* @__PURE__ */ t("span", {
		ref: i,
		className: e("kit-list-figure", r),
		children: n
	});
}
export { n as ListFigure };
