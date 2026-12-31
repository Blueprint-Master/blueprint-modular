/** Shared by the middleware and the pages. No import here: the middleware bundle stays small. */
/** The language the reader chose with the switch. */
export const LOCALE_COOKIE = "bpm-locale";
/** Language of the last English address opened, for the pages that have only one. */
export const VISIT_COOKIE = "bpm-visit-locale";
/** Set by the middleware when the address is an English one. */
export const LOCALE_HEADER = "x-bpm-locale";
export const PATH_HEADER = "x-bpm-path";
