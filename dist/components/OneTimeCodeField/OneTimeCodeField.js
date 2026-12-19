"use client";
import { cx as e } from "../../internal/cx.js";
import { TextField as t } from "../TextField/TextField.js";
import { codeDigits as n } from "./digits.js";
import { jsx as r } from "react/jsx-runtime";
import { useRef as i, useState as a } from "react";
// src/components/OneTimeCodeField/OneTimeCodeField.tsx
function o({ length: o, value: s, defaultValue: c = "", onChange: l, onComplete: u, className: d, ...f }) {
	let [p, m] = a(() => n(c, o)), h = s === void 0 ? p : n(s, o), g = i(h.length === o ? h : null), _ = (e) => {
		let t = n(e, o);
		s === void 0 && m(t), l?.(t), t.length === o && g.current !== t ? (g.current = t, u?.(t)) : t.length < o && (g.current = null);
	};
	return /* @__PURE__ */ r(t, {
		...f,
		value: h,
		onChange: _,
		inputMode: "numeric",
		autoComplete: "one-time-code",
		autoCorrect: "off",
		spellCheck: "false",
		autoCapitalize: "off",
		className: e("kit-one-time-code-field", d)
	});
}
export { o as OneTimeCodeField };
