import localFont from "next/font/local";

// Self-hosted fonts (see src/fonts/OFL.txt). Each exposes a CSS variable that
// theme/fonts.css builds the app's font stacks from.

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const cinzel = localFont({
  src: "../fonts/cinzel-latin.woff2",
  weight: "400 900",
  variable: "--font-cinzel",
  display: "swap",
});

// The Chinese fonts are subset to the app's UI characters only.
const wenKai = localFont({
  src: "../fonts/lxgw-wenkai-tc-ui.woff2",
  weight: "400",
  variable: "--font-wenkai",
  display: "swap",
  preload: false,
});

const lubrifont = localFont({
  src: "../fonts/wdxl-lubrifont-tc-ui.woff2",
  weight: "400",
  variable: "--font-lubrifont",
  display: "swap",
  preload: false,
});

export const fontVariables = [inter, cinzel, wenKai, lubrifont]
  .map((font) => font.variable)
  .join(" ");
