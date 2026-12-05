"use client";
import { cx as e } from "../../internal/cx.js";
import { Heading as t } from "react-aria-components";
import { jsx as n, jsxs as r } from "react/jsx-runtime";
import { useId as i } from "react";
// src/components/PageSection/PageSection.tsx
function a({ title: a, label: o, id: s, headingLevel: c = 2, tone: l, children: u, className: d, ref: f, titleRef: p }) {
	let m = i(), h = s ?? m;
	return /* @__PURE__ */ r("section", {
		ref: f,
		"aria-labelledby": h,
		className: e("kit-page-section", d),
		"data-tone": l,
		children: [/* @__PURE__ */ r("div", {
			className: "kit-page-section__header",
			children: [o !== void 0 && /* @__PURE__ */ n("p", {
				className: "kit-page-section__label",
				children: o
			}), /* @__PURE__ */ n(t, {
				ref: p,
				id: h,
				level: c,
				tabIndex: p ? -1 : void 0,
				className: "kit-page-section__title",
				children: a
			})]
		}), /* @__PURE__ */ n("div", {
			className: "kit-page-section__body",
			children: u
		})]
	});
}
export { a as PageSection };
