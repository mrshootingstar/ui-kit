"use client";
import { cx as e } from "../../internal/cx.js";
import { Mark as t } from "../../internal/Mark.js";
import { Button as n, Link as r, ToggleButton as i } from "react-aria-components";
import { jsx as a, jsxs as o } from "react/jsx-runtime";
// src/components/Chip/Chip.tsx
function s({ iconStart: e, iconEnd: n, children: r, isSelected: i }) {
	let s = i ? /* @__PURE__ */ a(t, { kind: "check" }) : e;
	return /* @__PURE__ */ o("span", {
		className: "kit-chip__container",
		children: [
			s && /* @__PURE__ */ a("span", {
				className: "kit-chip__icon",
				"aria-hidden": "true",
				children: s
			}),
			/* @__PURE__ */ a("span", {
				className: "kit-chip__label",
				children: r
			}),
			n && /* @__PURE__ */ a("span", {
				className: "kit-chip__icon",
				"aria-hidden": "true",
				children: n
			})
		]
	});
}
function c(t) {
	if (t.kind === "status") {
		let { kind: n, status: r = "neutral", icon: i, className: o, children: c, ...l } = t;
		return /* @__PURE__ */ a("span", {
			...l,
			className: e("kit-chip", o),
			"data-kind": n,
			"data-status": r,
			children: /* @__PURE__ */ a(s, {
				iconStart: i,
				children: c
			})
		});
	}
	if (t.kind === "filter") {
		let { kind: n, iconStart: r, iconEnd: o, className: c, children: l, ...u } = t;
		return /* @__PURE__ */ a(i, {
			...u,
			className: e("kit-chip", c),
			"data-kind": n,
			children: ({ isSelected: e }) => /* @__PURE__ */ a(s, {
				iconStart: r,
				iconEnd: o,
				isSelected: e,
				children: l
			})
		});
	}
	if (t.kind === "link") {
		let { kind: n, iconStart: i, iconEnd: o, className: c, children: l, onPress: u, ...d } = t;
		return /* @__PURE__ */ a(r, {
			...d,
			onPress: u && (() => u()),
			className: e("kit-chip", c),
			"data-kind": n,
			children: /* @__PURE__ */ a(s, {
				iconStart: i,
				iconEnd: o,
				children: l
			})
		});
	}
	let { kind: o, iconStart: c, iconEnd: l, className: u, children: d, onPress: f, ...p } = t;
	return /* @__PURE__ */ a(n, {
		...p,
		onPress: f && (() => f()),
		className: e("kit-chip", u),
		"data-kind": o,
		children: /* @__PURE__ */ a(s, {
			iconStart: c,
			iconEnd: l,
			children: d
		})
	});
}
export { c as Chip };
