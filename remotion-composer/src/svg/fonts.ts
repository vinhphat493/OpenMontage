import { loadBeVietnamPro } from "../lib/localFonts";

// Be Vietnam Pro, bundled in src/fonts (no network at render time), vi + latin subsets.
export const FONT = loadBeVietnamPro(["500", "700", "800"]).fontFamily;
