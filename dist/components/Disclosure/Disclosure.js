"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Disclosure as r, DisclosurePanel as i, Heading as a } from "react-aria-components";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
// src/components/Disclosure/Disclosure.tsx
function c({ title: c, summary: l, lead: u, headingLevel: d = 3, children: f, className: p, triggerRef: m, ...h }) {
	let { id: g } = h;
	return /* @__PURE__ */ s(r, {
		...h,
		className: e("kit-disclosure", p),
		render: g === void 0 ? void 0 : (e) => /* @__PURE__ */ o("div", {
			...e,
			id: g
		}),
		children: [
			/* @__PURE__ */ o(a, {
				level: d,
				className: "kit-disclosure__heading",
				children: /* @__PURE__ */ s(n, {
					ref: m,
					slot: "trigger",
					className: "kit-disclosure__trigger",
					children: [/* @__PURE__ */ s("span", {
						className: "kit-disclosure__text",
						children: [/* @__PURE__ */ o("span", {
							className: "kit-disclosure__title",
							children: c
						}), l !== void 0 && /* @__PURE__ */ o("span", {
							className: "kit-disclosure__summary",
							children: l
						})]
					}), /* @__PURE__ */ o(t, {
						kind: "chevron",
						className: "kit-disclosure__chevron"
					})]
				})
			}),
			u !== void 0 && /* @__PURE__ */ o("div", {
				className: "kit-disclosure__lead",
				children: u
			}),
			/* @__PURE__ */ o(i, {
				className: "kit-disclosure__panel",
				children: f
			})
		]
	});
}
export { c as Disclosure };
