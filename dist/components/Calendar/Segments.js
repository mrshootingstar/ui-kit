"use client";
import { DateFieldStateContext as e, DateInput as t, DateSegment as n, TimeFieldStateContext as r } from "react-aria-components";
import { jsx as i } from "react/jsx-runtime";
import { useContext as a } from "react";
// src/components/Calendar/Segments.tsx
function o({ firstRef: o, slot: s }) {
	let c = a(e), l = a(r), u = (c ?? l)?.segments.find((e) => e.isEditable)?.type;
	return /* @__PURE__ */ i(t, {
		slot: s,
		className: "kit-date-field__input",
		children: (e) => /* @__PURE__ */ i(n, {
			segment: e,
			ref: o && e.type === u ? o : void 0,
			className: "kit-date-field__segment"
		})
	});
}
export { o as Segments };
