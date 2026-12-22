import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum, useCourse } from "@/course/useCourse";

export function FocusBar() {
  const { course, route } = useCourse();
  const active = course.S.focus && route.kind === "lesson";

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select,[contenteditable],[role=dialog]")) return;
      if (e.key === "ArrowLeft") course.focusStep(1); // RTL: "next" is on the left
      if (e.key === "ArrowRight") course.focusStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, course]);

  if (!active) return null;
  const { cur, total } = course.pos();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border bg-popover/90 p-1.5 shadow-lg/10 backdrop-blur-xl">
        <Button variant="ghost" onClick={() => course.focusStep(-1)} disabled={cur === 0}><ChevronRight /> قبلی</Button>
        <span className="min-w-20 text-center text-sm tabular-nums text-muted-foreground">{faNum(cur + 1)} از {faNum(total)}</span>
        <Button onClick={() => course.focusStep(1)} disabled={cur >= total - 1}>بعدی <ChevronLeft /></Button>
        <Button variant="ghost" size="icon" aria-label="خروج از حالت تمرکز" onClick={() => course.setFocus(false)}><X /></Button>
      </div>
    </div>
  );
}
