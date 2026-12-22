import { useSyncExternalStore } from "react";
import { Course } from "@/legacy/engine";
import { DEFAULT_UI, type Ui } from "./ui-settings";

let version = 0;
function subscribe(cb: () => void) {
  const bump = () => { version++; cb(); };
  window.addEventListener("course:update", bump);
  window.addEventListener("hashchange", bump);
  return () => {
    window.removeEventListener("course:update", bump);
    window.removeEventListener("hashchange", bump);
  };
}

export type Route = { kind: "home" } | { kind: "roadmap" } | { kind: "lesson"; id: number };

export function parseRoute(): Route {
  const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
  if (parts[0] === "lesson" && Course.LESSONS.some((l) => l.id === Number(parts[1]))) return { kind: "lesson", id: Number(parts[1]) };
  if (parts[0] === "roadmap") return { kind: "roadmap" };
  return { kind: "home" };
}

/** Re-renders on every course change (progress, route, focus, parking, settings). */
export function useCourse() {
  useSyncExternalStore(subscribe, () => version);
  const ui: Ui = { ...DEFAULT_UI, ...Course.S.ui };
  return { course: Course, ui, route: parseRoute() };
}

export const faNum = (n: number) => n.toLocaleString("fa-IR");
