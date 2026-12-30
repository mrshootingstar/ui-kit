"use client";
import { cx as e } from "../../internal/cx.js";
import { countable as t, stackedMeterPercents as n } from "./percents.js";
import { useLocale as r } from "react-aria-components";
import { jsx as i, jsxs as a } from "react/jsx-runtime";
import { Fragment as o, useId as s } from "react";
// src/components/StackedMeter/StackedMeter.tsx
var c = " · ", l = ({ percentText: e, label: t, valueText: n }) => `${e} ${t} ${n}`;
function u({ label: u, segments: d, formatLine: f = l, showLine: p = !1, className: m, ref: h }) {
	let g = s(), { locale: _ } = r(), v = new Intl.NumberFormat(_, {
		style: "percent",
		maximumFractionDigits: 0
	}), y = new Intl.NumberFormat(_), b = n(d.map((e) => e.value)), x = d.map((e, n) => {
		let r = t(e.value), i = b[n];
		return {
			...e,
			value: r,
			percent: i,
			percentText: v.format(i / 100),
			valueText: y.format(r)
		};
	}), S = x.map(f);
	return /* @__PURE__ */ a("div", {
		ref: h,
		className: e("kit-stacked-meter", m),
		children: [/* @__PURE__ */ i("div", {
			className: "kit-stacked-meter__bar",
			role: "img",
			"aria-label": u,
			"aria-describedby": g,
			children: x.filter((e) => e.percent > 0).map((e) => /* @__PURE__ */ i("span", {
				className: "kit-stacked-meter__segment",
				"data-tone": e.tone,
				"data-pattern": e.pattern,
				style: { flexGrow: e.percent }
			}, e.id))
		}), p ? /* @__PURE__ */ i("p", {
			id: g,
			className: "kit-stacked-meter__line",
			children: x.map((e, t) => /* @__PURE__ */ a(o, { children: [/* @__PURE__ */ i("span", {
				className: "kit-stacked-meter__key",
				"data-tone": e.tone,
				"data-pattern": e.pattern,
				"aria-hidden": "true"
			}), t < x.length - 1 ? `${S[t]}${c}` : S[t]] }, e.id))
		}) : /* @__PURE__ */ i("span", {
			id: g,
			className: "kit-stacked-meter__description",
			children: S.join(c)
		})]
	});
}
export { u as StackedMeter };
