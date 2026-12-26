import type { Course, Resource } from './types';

let _courses: Course[] | null = null;
let _resources: Resource[] | null = null;

export async function loadCourses(): Promise<Course[]> {
  if (!_courses) {
    const r = await fetch('/courses.json');
    _courses = await r.json();
  }
  return _courses;
}
export async function loadResources(): Promise<Resource[]> {
  if (!_resources) {
    const r = await fetch('/resources.json');
    _resources = await r.json();
  }
  return _resources;
}