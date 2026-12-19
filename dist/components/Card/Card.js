"use client";
import { browserFocus as e } from "../../adapters/index.js";
import { ActionTarget as t } from "../../internal/Action.js";
import { cx as n } from "../../internal/cx.js";
import { Mark as r } from "../../internal/Mark.js";
import { Button as i } from "react-aria-components";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { useEffect as c, useRef as l } from "react";
// src/components/Card/Card.tsx
function u({ variant: e = "filled", include: i, action: a, children: c, className: l, ref: u }) {
	if (i) return /* @__PURE__ */ o(d, {
		include: i,
		variant: e,
		className: l,
		ref: u,
		children: c
	});
	let f = a?.isSelected !== void 0;
	return /* @__PURE__ */ s("article", {
		ref: u,
		className: n("kit-card", l),
		"data-variant": e,
		"data-actionable": a ? !0 : void 0,
		"data-selectable": f || void 0,
		"data-selected": a?.isSelected || void 0,
		"data-disabled": a?.isDisabled || void 0,
		children: [
			a && /* @__PURE__ */ o(t, {
				action: a,
				"aria-pressed": a.isSelected,
				isDisabled: a.isDisabled,
				className: "kit-card__action"
			}),
			a?.isSelected && /* @__PURE__ */ o(r, {
				kind: "check",
				className: "kit-card__check"
			}),
			/* @__PURE__ */ o("div", {
				className: "kit-card__content",
				children: c
			})
		]
	});
}
function d({ include: t, variant: u, children: d, className: f, ref: p }) {
	let { isIncluded: m, onIncludedChange: h, empty: g, addLabel: _, removeLabel: v, isDisabled: y } = t, b = l(null), x = l(!1);
	c(() => {
		x.current && (x.current = !1, e.moveTo(b.current));
	}, [m]);
	let S = (e) => () => {
		x.current = !0, h(e);
	};
	return /* @__PURE__ */ o("article", {
		ref: p,
		className: n("kit-card", f),
		"data-variant": u,
		"data-include": m ? "included" : "empty",
		"data-disabled": y || void 0,
		children: m ? /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o("div", {
			className: "kit-card__content",
			children: d
		}), /* @__PURE__ */ o(i, {
			ref: b,
			className: "kit-card__badge",
			"aria-label": v,
			isDisabled: y,
			onPress: S(!1),
			children: /* @__PURE__ */ o(r, { kind: "check" })
		})] }) : /* @__PURE__ */ s(i, {
			ref: b,
			className: "kit-card__add",
			"aria-label": _,
			isDisabled: y,
			onPress: S(!0),
			children: [/* @__PURE__ */ o("span", {
				className: "kit-card__plus",
				"aria-hidden": "true"
			}), /* @__PURE__ */ o("span", {
				className: "kit-card__empty",
				children: g
			})]
		})
	});
}
export { u as Card };
