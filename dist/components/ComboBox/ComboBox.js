"use client";
import { cx as e } from "../../internal/cx.js";
import { FieldLabel as t, FieldSupport as n, focusFromContainer as r } from "../../internal/Field.js";
import { Mark as i } from "../../internal/Mark.js";
import { Spinner as a } from "../../internal/Spinner.js";
import { useMeasuredThemeBoundary as o } from "../../internal/useMeasuredThemeBoundary.js";
import { browserFocus as s, browserThemeContainer as c } from "../../adapters/index.js";
import { Button as l, ComboBox as u, ComboBoxStateContext as d, Group as f, Header as p, Input as m, ListBox as h, ListBoxItem as g, ListBoxSection as _, Popover as v } from "react-aria-components";
import { Fragment as y, jsx as b, jsxs as x } from "react/jsx-runtime";
import { useContext as S, useRef as C } from "react";
// src/components/ComboBox/ComboBox.tsx
var w = {
	label: "kit-combo-box__label",
	required: "kit-combo-box__required",
	description: "kit-combo-box__description",
	error: "kit-combo-box__error"
}, T = () => !0;
function E({ isLoading: e, loadingText: t, emptyText: n }) {
	let r = S(d), i = !!r?.isOpen, a = i && r?.collection.size === 0;
	return /* @__PURE__ */ b("span", {
		role: "status",
		className: "kit-combo-box__status",
		"data-live-announcer": i ? "true" : void 0,
		children: e ? t : a ? n : null
	});
}
function D({ label: d, children: p, description: g, error: _, placeholder: y, onSelectionChange: S, filter: D = "contains", isLoading: O, loadingText: k = "Loading…", emptyText: A = "No results", isInvalid: j, requiredLabel: M = "required", openLabel: N = "Show suggestions", autoCapitalize: P, autoCorrect: F, spellCheck: I, className: L, ...R }) {
	let [z, B, V] = o(c), H = C(null);
	return /* @__PURE__ */ x(u, {
		...R,
		onSelectionChange: S && ((e) => S(e === null ? null : String(e))),
		defaultFilter: D === "none" ? T : void 0,
		allowsEmptyCollection: !0,
		isInvalid: j || !!_ || void 0,
		className: e("kit-combo-box", "kit-field", L),
		"data-loading": O || void 0,
		children: [
			/* @__PURE__ */ b("span", {
				ref: z,
				className: "kit-combo-box__anchor",
				hidden: !0
			}),
			/* @__PURE__ */ x(f, {
				role: "presentation",
				className: "kit-combo-box__frame",
				children: [/* @__PURE__ */ x("div", {
					className: e("kit-combo-box__container", "kit-field__container"),
					onMouseDown: (e) => r(e, H.current, s),
					children: [d !== void 0 && /* @__PURE__ */ b(t, {
						classes: w,
						isRequired: R.isRequired,
						requiredLabel: M,
						children: d
					}), /* @__PURE__ */ x("div", {
						className: "kit-combo-box__row",
						children: [/* @__PURE__ */ b(m, {
							ref: H,
							className: "kit-combo-box__input",
							placeholder: y,
							autoCapitalize: P,
							autoCorrect: F,
							spellCheck: I
						}), O && /* @__PURE__ */ b(a, {})]
					})]
				}), /* @__PURE__ */ b(l, {
					className: "kit-combo-box__trigger",
					"aria-label": N,
					children: /* @__PURE__ */ b(i, {
						kind: "chevron",
						className: "kit-combo-box__chevron"
					})
				})]
			}),
			/* @__PURE__ */ b(n, {
				classes: w,
				description: g,
				error: _
			}),
			/* @__PURE__ */ b(E, {
				isLoading: O,
				loadingText: k,
				emptyText: A
			}),
			V && /* @__PURE__ */ b(v, {
				className: "kit-combo-box__popover",
				offset: 0,
				UNSTABLE_portalContainer: B,
				children: /* @__PURE__ */ b(h, {
					className: "kit-combo-box__list",
					renderEmptyState: () => /* @__PURE__ */ b("div", {
						className: "kit-combo-box__empty",
						children: O ? k : A
					}),
					children: p
				})
			})
		]
	});
}
function O({ children: t, className: n, textValue: r, ...a }) {
	return /* @__PURE__ */ b(g, {
		...a,
		textValue: r ?? (typeof t == "string" ? t : void 0),
		className: e("kit-combo-box__item", n),
		children: ({ isSelected: e }) => /* @__PURE__ */ x(y, { children: [/* @__PURE__ */ b("span", {
			className: "kit-combo-box__item-label",
			children: t
		}), e && /* @__PURE__ */ b(i, {
			kind: "check",
			className: "kit-combo-box__check"
		})] })
	});
}
function k({ title: t, children: n, className: r, ...i }) {
	return /* @__PURE__ */ x(_, {
		...i,
		className: e("kit-combo-box__section", r),
		children: [t !== void 0 && /* @__PURE__ */ b(p, {
			className: "kit-combo-box__header",
			children: t
		}), n]
	});
}
var A = /*#__PURE__*/ Object.assign(D, {
	Item: O,
	Section: k
});
export { A as ComboBox };
