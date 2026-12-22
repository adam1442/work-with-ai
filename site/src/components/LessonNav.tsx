import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Compass, Home, Lock, Map as MapIcon, Search, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { faNum, useCourse } from "@/course/useCourse";

type Item = { num: number; label: string; id: number | null };
type Phase = { title: string; letter: string; items: Item[] };

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const toEn = (s: string) => s.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));

function parsePhases(road: [string, string[]][]): Phase[] {
  return road.map(([title, raw]) => {
    const [letter, ...rest] = title.split(" — ");
    return {
      title: rest.join(" — ") || title,
      letter,
      items: raw.map((s) => {
        const [txt, link] = s.split("|");
        const m = txt.match(/^([\d۰-۹]+)\s+(.*)$/);
        return { num: m ? Number(toEn(m[1])) : 0, label: m ? m[2] : txt, id: link ? Number(link) : null };
      }),
    };
  });
}

export function LessonNav({ onNavigate }: { onNavigate?: () => void }) {
  const { course, route } = useCourse();
  const phases = useMemo(() => parsePhases(course.ROAD), [course.ROAD]);
  const [query, setQuery] = useState("");
  const activeId = route.kind === "lesson" ? route.id : null;
  const activePhase = phases.find((p) => p.items.some((i) => i.id === activeId))?.letter;
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activePhase) setOpen((o) => ({ ...o, [activePhase]: true }));
  }, [activePhase]);
  useEffect(() => {
    document.querySelector("[data-active-lesson]")?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const q = query.trim();
  const total = course.progAll();
  const doneCount = course.LESSONS.filter((l) => course.progOf(l).pct === 100).length;
  const link = (active: boolean) =>
    cn(
      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      active && "bg-accent text-foreground",
    );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 p-4 pb-3">
        <div className="rounded-xl border bg-card p-3 shadow-xs/5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold">
              <Trophy className="size-3.5 text-brand" /> پیشرفت دوره
            </span>
            <span className="font-mono text-muted-foreground" dir="ltr">{total}%</span>
          </div>
          <Progress value={total} aria-label="پیشرفت کل دوره">
            <ProgressTrack className="h-2">
              <ProgressIndicator className="bg-brand" />
            </ProgressTrack>
          </Progress>
          <p className="mt-2 text-xs text-muted-foreground">
            {faNum(doneCount)} درس کامل از {faNum(course.LESSONS.length)} درس منتشرشده
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی درس…"
            aria-label="جست‌وجوی درس"
            className="*:data-[slot=input]:ps-9"
            unstyled={false}
          />
        </div>

        <nav className="grid grid-cols-2 gap-1" aria-label="صفحه‌های اصلی">
          <a href="#/home" onClick={onNavigate} className={link(route.kind === "home")}>
            <Home className="size-4" /> خانه
          </a>
          <a href="#/roadmap" onClick={onNavigate} className={link(route.kind === "roadmap")}>
            <MapIcon className="size-4" /> نقشه‌ی راه
          </a>
        </nav>
      </div>

      <ScrollArea className="flex-1 border-t" scrollFade>
        <div className="space-y-1.5 p-3" aria-label="فهرست درس‌ها">
          {phases.map((p) => {
            const items = q ? p.items.filter((i) => i.label.includes(q) || String(i.num) === toEn(q)) : p.items;
            if (!items.length) return null;
            const ready = p.items.filter((i) => i.id != null);
            const done = ready.filter((i) => course.progOf(course.LESSONS.find((l) => l.id === i.id)!).pct === 100).length;
            const isOpen = q ? true : !!open[p.letter];
            return (
              <Collapsible key={p.letter} open={isOpen} onOpenChange={(v) => setOpen((o) => ({ ...o, [p.letter]: v }))}>
                <CollapsibleTrigger className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground" dir="ltr">{p.letter}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.title}</span>
                  {ready.length > 0 && (
                    <Badge variant={done === ready.length ? "success" : "outline"} size="sm">
                      {faNum(done)}/{faNum(ready.length)}
                    </Badge>
                  )}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
                </CollapsibleTrigger>
                <CollapsiblePanel>
                  <ul className="mt-0.5 mb-1.5 space-y-0.5 border-s ms-5 ps-2">
                    {items.map((it) => (
                      <li key={`${p.letter}${it.num}`}>
                        <LessonRow item={it} active={it.id === activeId} onNavigate={onNavigate} />
                      </li>
                    ))}
                  </ul>
                </CollapsiblePanel>
              </Collapsible>
            );
          })}
          {q && phases.every((p) => !p.items.some((i) => i.label.includes(q) || String(i.num) === toEn(q))) && (
            <p className="p-4 text-center text-sm text-muted-foreground">درسی با این نام پیدا نشد.</p>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <button
          type="button"
          onClick={() => { course.goContinue(); onNavigate?.(); }}
          className="flex w-full items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-start text-sm font-medium text-foreground outline-none transition-colors hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Compass className="size-4 text-brand" /> از همان‌جا که بودم ادامه بده
        </button>
      </div>
    </div>
  );
}

function LessonRow({ item, active, onNavigate }: { item: Item; active: boolean; onNavigate?: () => void }) {
  const { course } = useCourse();
  const lesson = item.id != null ? course.LESSONS.find((l) => l.id === item.id) : undefined;
  const pct = lesson ? course.progOf(lesson).pct : 0;
  const done = pct === 100;
  const badge = (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold tabular-nums",
        done ? "border-brand bg-brand text-background" : active ? "border-brand text-brand" : "text-muted-foreground",
      )}
    >
      {done ? <Check className="size-3.5" strokeWidth={3} /> : lesson ? faNum(item.num) : <Lock className="size-3" />}
    </span>
  );
  if (!lesson) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-muted-foreground/60" aria-disabled="true">
        {badge}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <span className="text-[10px]">به‌زودی</span>
      </div>
    );
  }
  return (
    <a
      href={`#/lesson/${lesson.id}`}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-active-lesson={active ? "" : undefined}
      className={cn(
        "group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm leading-snug text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-brand-soft font-semibold text-foreground hover:bg-brand-soft",
      )}
    >
      {badge}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{item.label}</span>
        {pct > 0 && !done && (
          <span className="mt-1 block h-0.5 overflow-hidden rounded-full bg-input">
            <span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${pct}%` }} />
          </span>
        )}
      </span>
    </a>
  );
}
