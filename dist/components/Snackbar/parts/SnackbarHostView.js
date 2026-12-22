"use client";
import { cx as e } from "../../../internal/cx.js";
import { Button as t } from "../../Button/Button.js";
import { SnackbarContext as n } from "./context.js";
import { close as r, initialSnackbarState as i, msUntilExpiry as a, releaseLostFocus as o, setHold as s, show as c } from "./state.js";
import { jsx as l, jsxs as u } from "react/jsx-runtime";
import { useCallback as d, useEffect as f, useLayoutEffect as p, useMemo as m, useRef as h, useState as g } from "react";
// src/components/Snackbar/parts/SnackbarHostView.tsx
function _({ children: _, closeLabel: v, className: y, clock: b, scheduler: x, focus: S, onClose: C }) {
	let [w, T] = g(i), E = h(null), D = h(null), O = h(null), k = h(C);
	p(() => {
		k.current = C;
	});
	let A = d((e, t) => {
		let n = O.current;
		O.current = t, n && k.current?.(n.id, e);
	}, []), j = d((e) => {
		S.isWithin(E.current) && S.moveTo(D.current), D.current = null, T(r), A(e, null);
	}, [S, A]), M = d((e) => {
		T((t) => c(t, e, b.now())), A("replace", e);
	}, [b, A]), N = (e, t) => T((n) => s(n, e, t, b.now())), P = w.holds.focus, F = w.shown?.key;
	f(() => {
		P && !S.isWithin(E.current) && (S.moveTo(D.current), D.current = null, T((e) => o(e, !1, b.now())));
	}, [
		F,
		P,
		S,
		b
	]), f(() => {
		let e = a(w, b.now());
		return e === null ? void 0 : x.after(e, () => j("timeout"));
	}, [
		w,
		b,
		x,
		j
	]);
	let I = m(() => ({
		show: M,
		close: () => j("app")
	}), [M, j]), { shown: L } = w;
	return /* @__PURE__ */ u(n.Provider, {
		value: I,
		children: [_, /* @__PURE__ */ u("div", {
			ref: E,
			className: e("kit-snackbar", y),
			"data-react-aria-top-layer": "true",
			"data-open": L ? !0 : void 0,
			onPointerEnter: () => N("hover", !0),
			onPointerLeave: () => N("hover", !1),
			onFocus: (e) => {
				let t = S.enteredFrom(e.currentTarget, e.relatedTarget);
				t && (D.current = t), N("focus", !0);
			},
			onBlur: (e) => {
				S.leaves(e.currentTarget, e.relatedTarget) && N("focus", !1);
			},
			onKeyDown: (e) => {
				e.key === "Escape" && L && (e.preventDefault(), e.stopPropagation(), j("close"));
			},
			children: [
				/* @__PURE__ */ l("div", {
					role: "status",
					className: "kit-snackbar__text",
					children: L?.label
				}),
				L?.action && /* @__PURE__ */ l(t, {
					variant: "text",
					className: "kit-snackbar__action",
					onPress: () => {
						j("action"), L.action?.onPress();
					},
					children: L.action.label
				}),
				L && w.remainingMs === null && /* @__PURE__ */ l(t, {
					variant: "text",
					className: "kit-snackbar__close",
					onPress: () => j("close"),
					children: v
				})
			]
		})]
	});
}
export { _ as SnackbarHostView };
