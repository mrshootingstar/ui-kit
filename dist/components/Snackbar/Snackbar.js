"use client";
import { browserClock as e, browserFocus as t, browserScheduler as n } from "../../adapters/index.js";
import { SnackbarContext as r } from "./parts/context.js";
import { snackbarDuration as i } from "./parts/state.js";
import { SnackbarHostView as a } from "./parts/SnackbarHostView.js";
import { jsx as o } from "react/jsx-runtime";
import { useContext as s } from "react";
// src/components/Snackbar/Snackbar.tsx
function c() {
	let e = s(r);
	if (!e) throw Error("useSnackbar needs a SnackbarHost above it.");
	return e;
}
function l({ closeLabel: r = "Close", ...i }) {
	return /* @__PURE__ */ o(a, {
		...i,
		closeLabel: r,
		clock: e,
		scheduler: n,
		focus: t
	});
}
export { l as SnackbarHost, i as snackbarDuration, c as useSnackbar };
