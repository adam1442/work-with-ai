import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Sheet, SheetDescription, SheetHeader, SheetPanel, SheetPopup, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useCourse } from "@/course/useCourse";

export function ParkingSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { course } = useCourse();
  const [text, setText] = useState("");
  const add = () => { course.addPark(text); setText(""); };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup side="right" className="max-w-md">
        <SheetHeader>
          <SheetTitle>🅿 پارکینگ ایده</SheetTitle>
          <SheetDescription>وسط درس فکر دیگری آمد؟ یک خط بنویس، پارکش کن و برگرد. بعداً سراغش می‌روی.</SheetDescription>
        </SheetHeader>
        <SheetPanel className="space-y-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) add(); }}
            placeholder="مثلاً: بعداً سایه هم اضافه کنم…"
            aria-label="ایده‌ی جدید"
          />
          <div className="flex items-center justify-between gap-2">
            <Button onClick={add} disabled={!text.trim()}><Plus /> پارک کن</Button>
            <span className="text-xs text-muted-foreground"><Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd></span>
          </div>
          <ul className="space-y-2">
            {course.S.parking.map((t, i) => (
              <li key={`${i}-${t}`} className="flex items-start justify-between gap-2 rounded-lg border bg-card p-3 text-sm shadow-xs/5">
                <span className="min-w-0 break-words leading-relaxed">{t}</span>
                <Button variant="ghost" size="icon-xs" aria-label="حذف" onClick={() => course.removePark(i)}><X /></Button>
              </li>
            ))}
            {course.S.parking.length === 0 && <li className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">هنوز چیزی پارک نکرده‌ای.</li>}
          </ul>
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}
