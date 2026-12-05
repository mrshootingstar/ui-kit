"use client";
import { cx as e } from "../../../internal/cx.js";
import { Button as t } from "../../Button/Button.js";
import { SnackbarContext as n } from "./context.js";
import { close as r, initialSnackbarState as i, msUntilExpiry as a, releaseLostFocus as o, setHold as s, show as c } from "./state.js";
import { jsx as l, jsxs as u } from "react/jsx-runtime";
import { useCallback as d, useEffect as f, useMemo as p, useRef as m, useState as h } from "react";
// src/components/Snackbar/parts/SnackbarHostView.tsx
function g({ children: g, closeLabel: _, className: v, clock: y, scheduler: b, focus: x }) {
	let [S, C] = h(i), w = m(null), T = m(null), E = d(() => {
		x.isWithin(w.current) && x.moveTo(T.current), T.current = null, C(r);
	}, [x]), D = d((e) => C((t) => c(t, e, y.now())), [y]), O = (e, t) => C((n) => s(n, e, t, y.now())), k = S.holds.focus, A = S.shown?.key;
	f(() => {
		k && !x.isWithin(w.current) && (x.moveTo(T.current), T.current = null, C((e) => o(e, !1, y.now())));
	}, [
		A,
		k,
		x,
		y
	]), f(() => {
		let e = a(S, y.now());
		return e === null ? void 0 : b.after(e, E);
	}, [
		S,
		y,
		b,
		E
	]);
	let j = p(() => ({
		show: D,
		close: E
	}), [D, E]), { shown: M } = S;
	return /* @__PURE__ */ u(n.Provider, {
		value: j,
		children: [g, /* @__PURE__ */ u("div", {
			ref: w,
			className: e("kit-snackbar", v),
			"data-react-aria-top-layer": "true",
			"data-open": M ? !0 : void 0,
			onPointerEnter: () => O("hover", !0),
			onPointerLeave: () => O("hover", !1),
			onFocus: (e) => {
				let t = x.enteredFrom(e.currentTarget, e.relatedTarget);
				t && (T.current = t), O("focus", !0);
			},
			onBlur: (e) => {
				x.leaves(e.currentTarget, e.relatedTarget) && O("focus", !1);
			},
			onKeyDown: (e) => {
				e.key === "Escape" && M && (e.preventDefault(), e.stopPropagation(), E());
			},
			children: [
				/* @__PURE__ */ l("div", {
					role: "status",
					className: "kit-snackbar__text",
					children: M?.label
				}),
				M?.action && /* @__PURE__ */ l(t, {
					variant: "text",
					className: "kit-snackbar__action",
					onPress: () => {
						M.action?.onPress(), E();
					},
					children: M.action.label
				}),
				M && S.remainingMs === null && /* @__PURE__ */ l(t, {
					variant: "text",
					className: "kit-snackbar__close",
					onPress: E,
					children: _
				})
			]
		})]
	});
}
export { g as SnackbarHostView };
