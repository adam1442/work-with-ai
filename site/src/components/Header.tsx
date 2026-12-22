import { Download, Focus, Menu, Moon, Play, Settings2, StickyNote, Sun, TreeDeciduous } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { faNum, useCourse } from "@/course/useCourse";
import { ZIP } from "@/legacy/engine";
import { cn } from "@/lib/utils";
import type { ReactElement } from "react";

function Tip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipPopup>{label}</TooltipPopup>
    </Tooltip>
  );
}

export function Header({
  onMenu, onSettings, onParking,
}: { onMenu: () => void; onSettings: () => void; onParking: () => void }) {
  const { course, route } = useCourse();
  const isDark = document.documentElement.classList.contains("dark");
  const pct = course.progAll();
  const focus = course.S.focus;
  const onLesson = route.kind === "lesson";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70" style={{ height: "var(--header-h)" }}>
      <div className="mx-auto flex h-full items-center gap-2 px-3 sm:px-4" style={{ maxWidth: "var(--site-max)" }}>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="فهرست درس‌ها" onClick={onMenu}>
          <Menu />
        </Button>

        <a href="#/home" className="group flex items-center gap-2.5 rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs/10 transition-transform group-hover:-rotate-6">
            <TreeDeciduous className="size-4.5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">درخت‌ساز</span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">C# · WPF · OpenGL</span>
          </span>
        </a>

        <div className="ms-auto flex items-center gap-1.5">
          <Button size="sm" onClick={() => course.goContinue()} className="gap-1.5">
            <Play className="fill-current" /> <span className="max-sm:hidden">از اینجا ادامه بده</span>
          </Button>

          <Tip label="حالت تمرکز: فقط یک بخش از درس را نشان بده">
            <Button
              variant={focus ? "default" : "outline"}
              size="sm"
              aria-pressed={focus}
              disabled={!onLesson && !focus}
              onClick={() => course.setFocus(!focus)}
            >
              <Focus /> <span className="max-md:hidden">تمرکز</span>
            </Button>
          </Tip>

          <Tip label="پارکینگ ایده: فکرهای پراکنده را اینجا بنویس">
            <Button variant="outline" size="sm" onClick={onParking} className="relative">
              <StickyNote /> <span className="max-md:hidden">پارکینگ</span>
              {course.S.parking.length > 0 && <Badge size="sm" variant="info">{faNum(course.S.parking.length)}</Badge>}
            </Button>
          </Tip>

          <Tip label="دانلود پروژه (zip)">
            <Button variant="outline" size="sm" render={<a href={ZIP} rel="noopener" />} className="max-lg:hidden">
              <Download /> دانلود
            </Button>
          </Tip>

          <Tip label={isDark ? "تم روشن" : "تم تیره"}>
            <Button variant="ghost" size="icon" aria-label="تغییر تم" onClick={() => course.setTheme(isDark ? "light" : "dark")}>
              {isDark ? <Sun /> : <Moon />}
            </Button>
          </Tip>

          <Tip label="تنظیمات نمایش">
            <Button variant="ghost" size="icon" aria-label="تنظیمات" onClick={onSettings}>
              <Settings2 />
            </Button>
          </Tip>
        </div>
      </div>
      <div
        role="progressbar" aria-label="پیشرفت کل دوره" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
        className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-transparent"
      >
        <div className={cn("h-full bg-brand transition-[width] duration-500")} style={{ width: `${pct}%` }} />
      </div>
    </header>
  );
}
