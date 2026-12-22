import { memo, useEffect, useLayoutEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Header } from "@/components/Header";
import { LessonNav } from "@/components/LessonNav";
import { SettingsSheet } from "@/components/SettingsSheet";
import { ParkingSheet } from "@/components/ParkingSheet";
import { FocusBar } from "@/components/FocusBar";
import { Sheet, SheetPopup, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { applyUi } from "@/course/ui-settings";
import { useCourse } from "@/course/useCourse";
import { startCourse } from "@/legacy/engine";

/** The lesson engine owns everything inside <main id="app">; React must never render children here. */
const LessonHost = memo(function LessonHost() {
  return <main id="app" tabIndex={-1} />;
});

export default function App() {
  const { ui } = useCourse();
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  const [parking, setParking] = useState(false);

  useLayoutEffect(() => { applyUi(ui); }, [ui.siteWidth, ui.siteMax, ui.align, ui.contentWidth, ui.fontScale]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => startCourse(), []);
  // let WebGL / canvas demos re-measure after the layout changes
  useEffect(() => { const t = setTimeout(() => window.dispatchEvent(new Event("resize")), 320); return () => clearTimeout(t); }, [ui.siteWidth, ui.siteMax, ui.align, ui.contentWidth, ui.sidebar]);

  return (
    <TooltipProvider delay={300}>
      <a href="#app" onClick={(e) => { e.preventDefault(); document.getElementById("app")?.focus(); }}
        className="sr-only z-50 rounded-lg bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        پرش به محتوا
      </a>
      <Header onMenu={() => setMenu(true)} onSettings={() => setSettings(true)} onParking={() => setParking(true)} />
      <div
        className={cn("mx-auto flex w-full items-stretch", ui.siteWidth === "centered" && "min-[1200px]:border-x")}
        style={{ maxWidth: "var(--site-max)", minHeight: "calc(100dvh - var(--header-h))" }}
      >
        {ui.sidebar && (
          <aside
            aria-label="فهرست درس‌ها"
            className="sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-80 shrink-0 border-e bg-card/40 lg:block"
          >
            <LessonNav />
          </aside>
        )}
        <div className="flex min-w-0 flex-1" style={{ justifyContent: "var(--content-justify)" }}>
          <LessonHost />
        </div>
      </div>

      <Sheet open={menu} onOpenChange={setMenu}>
        {/* the page is RTL, so the "left" sheet slides in from the right edge */}
        <SheetPopup side="left" className="max-w-sm" showCloseButton={false}>
          <SheetHeader className="sr-only"><SheetTitle>فهرست درس‌ها</SheetTitle><SheetDescription>همه‌ی درس‌های دوره</SheetDescription></SheetHeader>
          <LessonNav onNavigate={() => setMenu(false)} />
        </SheetPopup>
      </Sheet>
      <SettingsSheet open={settings} onOpenChange={setSettings} />
      <ParkingSheet open={parking} onOpenChange={setParking} />
      <FocusBar />
    </TooltipProvider>
  );
}
