export type Ui = {
  siteWidth: "full" | "centered";
  siteMax: number; // px, used when siteWidth === "centered"
  align: "right" | "center" | "left"; // where the lesson column sits inside the page
  contentWidth: number; // px, 0 = fill the available space
  fontScale: number; // percent
  sidebar: boolean;
};

export const DEFAULT_UI: Ui = {
  siteWidth: "centered",
  siteMax: 1480,
  align: "center",
  contentWidth: 880,
  fontScale: 100,
  sidebar: true,
};

const JUSTIFY = { right: "flex-start", center: "center", left: "flex-end" } as const; // the page is RTL

export function applyUi(ui: Ui): void {
  const s = document.documentElement.style;
  s.setProperty("--site-max", ui.siteWidth === "full" ? "100%" : `${ui.siteMax}px`);
  s.setProperty("--content-max", ui.contentWidth ? `${ui.contentWidth}px` : "100%");
  s.setProperty("--content-justify", JUSTIFY[ui.align]);
  s.setProperty("--font-scale", String(ui.fontScale / 100));
}
