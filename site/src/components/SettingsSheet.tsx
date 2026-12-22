import type { ReactNode } from "react";
import { AlignCenter, AlignLeft, AlignRight, Monitor, Moon, PanelRight, RotateCcw, Sun } from "lucide-react";
import { Sheet, SheetDescription, SheetFooter, SheetHeader, SheetPanel, SheetPopup, SheetTitle } from "@/components/ui/sheet";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DEFAULT_UI, type Ui } from "@/course/ui-settings";
import { useCourse } from "@/course/useCourse";

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {hint && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Seg<T extends string | number>({
  value, onChange, options, label,
}: { value: T; onChange: (v: T) => void; options: { v: T; label: ReactNode }[]; label: string }) {
  return (
    <SegmentedControl className="w-full" aria-label={label}>
      {options.map((o) => (
        <SegmentedControlItem key={String(o.v)} className="flex-1" aria-current={o.v === value ? "page" : undefined} onClick={() => onChange(o.v)}>
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{title}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

/** A tiny live drawing of the page so the effect of every option is obvious. */
function Preview({ ui }: { ui: Ui }) {
  const justify = { right: "flex-start", center: "center", left: "flex-end" }[ui.align];
  const avail = (ui.siteWidth === "full" ? 1700 : ui.siteMax) - (ui.sidebar ? 320 : 0);
  const w = ui.contentWidth ? Math.min(100, (ui.contentWidth / avail) * 100) : 100;
  return (
    <div className="rounded-xl border bg-muted p-3" aria-hidden="true">
      <div className="mx-auto flex h-28 flex-col overflow-hidden rounded-lg border bg-background shadow-xs/5 transition-[width] duration-300" style={{ width: ui.siteWidth === "full" ? "100%" : "78%" }}>
        <div className="flex h-3.5 items-center gap-1 border-b bg-muted/60 px-1.5"><i className="size-1.5 rounded-full bg-brand" /><i className="h-1 w-8 rounded bg-input" /></div>
        <div className="flex min-h-0 flex-1">
          {ui.sidebar && (
            <div className="w-1/5 space-y-1 border-e bg-muted/50 p-1.5">
              {[0, 1, 2, 3, 4].map((i) => <i key={i} className="block h-1 rounded bg-input" style={{ width: `${90 - i * 9}%` }} />)}
            </div>
          )}
          <div className="flex min-w-0 flex-1 p-1.5" style={{ justifyContent: justify }}>
            <div className="h-full rounded-md border border-brand/40 bg-brand-soft p-1.5 transition-[width] duration-300" style={{ width: `${w}%` }}>
              <i className="mb-1 block h-1.5 w-1/2 rounded bg-brand/50" />
              {[0, 1, 2].map((i) => <i key={i} className="mb-1 block h-1 rounded bg-brand/25" style={{ width: `${100 - i * 15}%` }} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { course, ui } = useCourse();
  const set = (p: Partial<Ui>) => course.setUi(p);
  const theme = course.S.theme ?? "system";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup side="right" className="max-w-md">
        <SheetHeader>
          <SheetTitle>تنظیمات نمایش</SheetTitle>
          <SheetDescription>چیدمان سایت را با سلیقه‌ی خودت بچین. همه‌چیز خودکار ذخیره می‌شود.</SheetDescription>
        </SheetHeader>
        <SheetPanel className="space-y-6">
          <Preview ui={ui} />

          <Group title="عرض وبسایت" hint="تمام‌عرض: کل پنجره استفاده می‌شود. وسط‌چین: صفحه در یک قاب وسط پنجره می‌نشیند.">
            <Seg label="عرض وبسایت" value={ui.siteWidth} onChange={(v) => set({ siteWidth: v })}
              options={[{ v: "full", label: "تمام‌عرض" }, { v: "centered", label: "وسط‌چین" }]} />
            {ui.siteWidth === "centered" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>بیشینه‌ی عرض قاب</span>
                  <span className="font-mono" dir="ltr">{ui.siteMax}px</span>
                </div>
                <Slider min={1000} max={1920} step={20} value={ui.siteMax} onValueChange={(v) => set({ siteMax: Array.isArray(v) ? v[0] : v })} getAriaLabel={() => "بیشینه‌ی عرض قاب"} />
              </div>
            )}
          </Group>

          <Separator />

          <Group title="جایگاه متن درس" hint="ستون متن درس‌ها را کنار نوار درس‌ها به راست، وسط یا چپ ببر.">
            <Seg label="جایگاه متن درس" value={ui.align} onChange={(v) => set({ align: v })}
              options={[
                { v: "right", label: <><AlignRight /> راست</> },
                { v: "center", label: <><AlignCenter /> وسط</> },
                { v: "left", label: <><AlignLeft /> چپ</> },
              ]} />
            <Seg label="عرض ستون متن" value={ui.contentWidth} onChange={(v) => set({ contentWidth: v })}
              options={[{ v: 720, label: "باریک" }, { v: 880, label: "متوسط" }, { v: 1080, label: "عریض" }, { v: 0, label: "کامل" }]} />
          </Group>

          <Separator />

          <Group title="خواندن">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>اندازه‌ی نوشته‌ها</span>
                <span dir="ltr" className="font-mono">{ui.fontScale}%</span>
              </div>
              <Slider min={85} max={130} step={5} value={ui.fontScale} onValueChange={(v) => set({ fontScale: Array.isArray(v) ? v[0] : v })} getAriaLabel={() => "اندازه‌ی نوشته‌ها"} />
            </div>
            <Row title="نوار درس‌ها" hint="فهرست درس‌ها در سمت راست">
              <Switch checked={ui.sidebar} onCheckedChange={(v) => set({ sidebar: v })} aria-label="نمایش نوار درس‌ها" />
            </Row>
            <Row title="حالت تمرکز" hint="فقط یک بخش از درس، با دکمه‌ی بعدی">
              <Switch checked={course.S.focus} onCheckedChange={(v) => course.setFocus(v)} aria-label="حالت تمرکز" />
            </Row>
          </Group>

          <Separator />

          <Group title="تم">
            <Seg label="تم" value={theme} onChange={(v) => course.setTheme(v === "system" ? null : v)}
              options={[
                { v: "light", label: <><Sun /> روشن</> },
                { v: "dark", label: <><Moon /> تیره</> },
                { v: "system", label: <><Monitor /> سیستم</> },
              ]} />
          </Group>
        </SheetPanel>
        <SheetFooter>
          <Button variant="outline" onClick={() => set({ ...DEFAULT_UI })}><RotateCcw /> بازنشانی چیدمان</Button>
          <Button onClick={() => onOpenChange(false)}><PanelRight /> تمام</Button>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  );
}
