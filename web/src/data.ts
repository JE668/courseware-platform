import type { Course, Resource, Unified } from "./types";

let _unified: Unified | null = null;
let _courses: Course[] | null = null;
let _resources: Resource[] | null = null;

export async function loadUnified(): Promise<Unified> {
  if (!_unified) {
    const r = await fetch("/unified.json");
    _unified = await r.json();
  }
  return _unified;
}
export async function loadCourses(): Promise<Course[]> {
  if (!_courses) {
    const r = await fetch("/courses.json");
    _courses = (await r.json()) as Course[];
  }
  return _courses;
}
export async function loadResources(): Promise<Resource[]> {
  if (!_resources) {
    const r = await fetch("/resources.json");
    _resources = (await r.json()) as Resource[];
  }
  return _resources;
}