export interface Lesson { id: number; title: string; minutes: number; hook: string; [k: string]: unknown }
export interface Progress { d: number; n: number; pct: number }
export interface CourseState {
  theme: "light" | "dark" | null; focus: boolean; done: Record<string, boolean>;
  last: { lesson: number; sec: number } | null; parking: string[]; ui: Partial<import("../course/ui-settings").Ui>;
}
export const ZIP: string;
export const ROAD: [string, string[]][];
export function applyTheme(): void;
export function startCourse(): () => void;
export const Course: {
  S: CourseState; LESSONS: Lesson[]; ROAD: [string, string[]][];
  progOf(l: Lesson): Progress; progAll(): number; goContinue(): void;
  setTheme(t: "light" | "dark" | null): void; setFocus(v: boolean): void;
  setUi(patch: Partial<import("../course/ui-settings").Ui>): void;
  focusStep(d: number): void; pos(): { cur: number; total: number };
  addPark(t: string): void; removePark(i: number): void;
};
