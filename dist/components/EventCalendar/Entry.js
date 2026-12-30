"use client";
import { iconCheck as e, iconEditNote as t, iconRepeat as n, iconSchedule as r, iconSync as i, iconViewBox as a, iconWarning as o } from "../../icons.js";
import { Button as s, VisuallyHidden as c } from "react-aria-components";
import { Fragment as l, jsx as u, jsxs as d } from "react/jsx-runtime";
// src/components/EventCalendar/Entry.tsx
var f = {
	scheduled: r,
	"in-progress": i,
	done: e,
	attention: o,
	draft: t,
	projected: n
};
function p({ status: e, className: t = "kit-event__glyph" }) {
	return /* @__PURE__ */ u("svg", {
		className: t,
		"data-status": e,
		viewBox: a,
		fill: "currentColor",
		"aria-hidden": "true",
		children: /* @__PURE__ */ u("path", { d: f[e] })
	});
}
function m({ marks: e, max: t }) {
	if (e.length === 0) return null;
	let n = e.length > t, r = n ? e.slice(0, Math.max(0, t - 1)) : e;
	return /* @__PURE__ */ d("span", {
		className: "kit-event__marks",
		children: [r.map((e, t) => /* @__PURE__ */ u("span", {
			className: "kit-event__mark",
			children: e
		}, t)), n && /* @__PURE__ */ u("span", {
			className: "kit-event__more",
			children: `+${e.length - r.length}`
		})]
	});
}
var h = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
function g({ entry: e, maxMarks: t, onOpen: n, tabIndex: r, entryRef: i, onFocus: a }) {
	let o = /* @__PURE__ */ d(l, { children: [
		/* @__PURE__ */ u("span", {
			className: "kit-event__time",
			children: e.time
		}),
		/* @__PURE__ */ u("span", {
			className: "kit-event__title",
			children: e.title
		}),
		/* @__PURE__ */ u(m, {
			marks: e.marks,
			max: t
		}),
		/* @__PURE__ */ d("span", {
			className: "kit-event__status",
			children: [
				/* @__PURE__ */ u(p, { status: e.status }),
				/* @__PURE__ */ u("span", {
					className: "kit-event__status-word",
					children: e.statusLabel
				}),
				e.repeats && /* @__PURE__ */ d(l, { children: [e.status !== "projected" && /* @__PURE__ */ u(p, {
					status: "projected",
					className: "kit-event__glyph kit-event__repeats"
				}), /* @__PURE__ */ u(c, {
					elementType: "span",
					children: `, ${e.repeats}`
				})] })
			]
		})
	] }), f = {
		className: "kit-event",
		"data-status": e.status
	};
	return e.href ? /* @__PURE__ */ u("a", {
		...f,
		ref: i,
		href: e.href,
		tabIndex: r,
		onFocus: a,
		onClick: n && ((t) => {
			h(t) && (t.preventDefault(), n(e.id));
		}),
		children: o
	}) : n ? /* @__PURE__ */ u(s, {
		...f,
		ref: i,
		excludeFromTabOrder: r < 0,
		onFocus: a,
		onPress: () => n(e.id),
		children: o
	}) : /* @__PURE__ */ u("span", {
		...f,
		children: o
	});
}
export { g as DefaultEntry, p as StatusGlyph };
