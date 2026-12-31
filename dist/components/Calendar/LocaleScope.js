"use client";
import { I18nProvider as e } from "react-aria-components";
import { jsx as t } from "react/jsx-runtime";
// src/components/Calendar/LocaleScope.tsx
function n({ locale: n, children: r }) {
	return /* @__PURE__ */ t(e, {
		locale: n,
		children: r
	});
}
function r({ locale: e, children: r }) {
	return e ? /* @__PURE__ */ t(n, {
		locale: e,
		children: r
	}) : r;
}
export { n as LocaleProvider, r as LocaleScope };
