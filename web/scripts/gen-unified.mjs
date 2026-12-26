// 生成统一数据集：把 courses.json + resources.json 合并成一个 unified.json
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "public");

const courses = JSON.parse(readFileSync(join(root, "courses.json"), "utf8"));
const resources = JSON.parse(readFileSync(join(root, "resources.json"), "utf8"));

const CANON = {
  physics: "物理", chemistry: "化学", biology: "生物", geography: "地理",
  chinese: "语文", math: "数学", english: "英语",
  科学: "物理", // 磁悬浮列车等科学资源归物理
  物理: "物理", 化学: "化学", 生物: "生物", 地理: "地理", 语文: "语文", 数学: "数学", 英语: "英语",
};
function normSubj(s) {
  if (!s) return "其他";
  if (CANON[s]) return CANON[s];
  if (/[一-龥]/.test(s)) return s;
  return "其他";
}

const resBySubject = {};
for (const r of resources) {
  const s = normSubj(r.subject);
  if (!resBySubject[s]) resBySubject[s] = [];
  resBySubject[s].push(r);
}

const subjects = {};
for (const c of courses) {
  const s = normSubj(c.subject);
  if (!subjects[s]) subjects[s] = { courses: [], chapters: [] };
  subjects[s].courses.push(c);
  const ch = c.chapter || "未分章节";
  if (!subjects[s].chapters.includes(ch)) subjects[s].chapters.push(ch);
}

// 资源分配：chapter 精确匹配到课程章节 → 挂到该章节；否则 → 主题桶
for (const [s, rs] of Object.entries(resBySubject)) {
  if (!subjects[s]) subjects[s] = { courses: [], chapters: [] };
  const known = new Set(subjects[s].chapters);
  const matched = {};
  const unmatched = [];
  for (const r of rs) {
    if (r.chapter && known.has(r.chapter)) {
      if (!matched[r.chapter]) matched[r.chapter] = [];
      matched[r.chapter].push(r);
    } else {
      unmatched.push(r);
    }
  }
  subjects[s]._chapterRes = matched;
  if (unmatched.length) subjects[s]._buckets = { 主题资源: unmatched };
  else subjects[s]._buckets = {};
}

const SUBJ_ORDER = ["物理", "化学", "生物", "地理", "数学", "语文", "英语", "高考真题", "其他"];
const out = {
  generatedAt: new Date().toISOString(),
  subjects: SUBJ_ORDER.filter((s) => { const v = subjects[s]; return v && (v.courses.length || (v._buckets && Object.keys(v._buckets).length) || (v._chapterRes && Object.keys(v._chapterRes).length)); }).map((s) => {
    const v = subjects[s];
    const chRes = v._chapterRes || {};
    return {
      label: s,
      courseCount: v.courses.length,
      chapters: v.chapters.map((ch) => ({
        name: ch,
        courses: v.courses.filter((c) => (c.chapter || "未分章节") === ch),
        resources: chRes[ch] || [],
      })),
      buckets: v._buckets || {},
    };
  }),
};

writeFileSync(join(root, "unified.json"), JSON.stringify(out));
console.log("unified.json:", Object.keys(subjects).filter(k=>subjects[k].courses.length).join(", "), "| courses", courses.length, "| resources", resources.length);