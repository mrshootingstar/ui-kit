"use client";
import { Button as e, Link as t } from "react-aria-components";
import { jsx as n } from "react/jsx-runtime";
// src/internal/Action.tsx
function r({ action: r, className: i, children: a, isDisabled: o, "aria-pressed": s, ...c }) {
	let l = {
		"aria-label": r.label,
		...c
	};
	return r.href === void 0 ? /* @__PURE__ */ n(e, {
		...l,
		"aria-pressed": s,
		onPress: r.onPress,
		isDisabled: o,
		className: i,
		children: a
	}) : /* @__PURE__ */ n(t, {
		...l,
		href: r.href,
		isDisabled: o,
		className: i,
		children: a
	});
}
export { r as ActionTarget };
