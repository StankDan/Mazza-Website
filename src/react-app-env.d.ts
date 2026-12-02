/// <reference types="react-scripts" />

interface Window {
  /** Postavlja scripts/prerender.js dok snima stranice. */
  __PRERENDER__?: boolean;
}
