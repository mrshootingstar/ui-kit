import { createContext } from 'react';
import type { SnackbarMessage } from './state';

export type Snackbars = {
  /** Shows a message, replacing the one on screen. */
  show: (message: SnackbarMessage) => void;
  close: () => void;
};

export const SnackbarContext = /*#__PURE__*/ createContext<Snackbars | null>(null);
